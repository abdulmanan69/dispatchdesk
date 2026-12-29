import { getSetting } from '../../lib/settings.js';
import { HttpError } from '../../lib/errors.js';
import * as census from '../carriers/fmcsaCensus.js';
import { EIA_REGIONS, STATES, regionForState } from './geo.js';
import { markOk, markError } from './live.js';

/**
 * Market data from public sources only:
 * - EIA Open Data API v2: weekly No. 2 diesel retail prices (needs a free API key).
 * - FMCSA Company Census (data.transportation.gov): active carriers per state (no key).
 * Results are cached in memory; nothing is invented when a source fails.
 */
const EIA_URL = 'https://api.eia.gov/v2/petroleum/pri/gnd/data/';
export const EIA_SOURCE_URL = 'https://www.eia.gov/petroleum/gasdiesel/';
export const CENSUS_SOURCE_URL = 'https://data.transportation.gov/Trucking-and-Motorcoaches/Motor-Carrier-Registrations-Census-Files/az4n-8mr2';
const DIESEL_TTL = 6 * 3600000;
const CENSUS_TTL = 24 * 3600000;
// After a failure the source is not asked again for this long (the last good value, if any, is served meanwhile).
const FAIL_TTL = 10 * 60000;

const cache = { diesel: null, dieselAt: 0, dieselKey: '', dieselFail: null, census: null, censusAt: 0, censusFail: null };
// Concurrent requests share one upstream call per source.
const pending = { diesel: null, census: null };
export function clearMarketCache() {
  Object.assign(cache, { diesel: null, dieselAt: 0, dieselKey: '', dieselFail: null, census: null, censusAt: 0, censusFail: null });
  pending.diesel = null;
  pending.census = null;
}

async function fetchDiesel(apiKey, fetchImpl = globalThis.fetch) {
  const url = new URL(EIA_URL);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('frequency', 'weekly');
  url.searchParams.set('data[0]', 'value');
  // No. 2 diesel and regular gasoline, last ~13 weeks (current, change, and a 12-week history).
  url.searchParams.append('facets[product][]', 'EPD2D');
  url.searchParams.append('facets[product][]', 'EPMR');
  url.searchParams.set('start', new Date(Date.now() - 95 * 86400000).toISOString().slice(0, 10));
  for (const d of Object.keys(EIA_REGIONS)) url.searchParams.append('facets[duoarea][]', d);
  url.searchParams.set('sort[0][column]', 'period');
  url.searchParams.set('sort[0][direction]', 'desc');
  url.searchParams.set('length', '400');
  let res;
  try {
    res = await fetchImpl(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  } catch (err) {
    throw new HttpError(502, `EIA unreachable: ${err.message}`);
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new HttpError(502, `EIA error (${res.status}): ${body?.error?.message || body?.error || 'request failed'}`);
  const rows = body?.response?.data || [];
  const byKey = {};
  for (const r of rows) {
    const v = Number(r.value);
    if (!Number.isFinite(v)) continue;
    const product = r.product || 'EPD2D';
    (byKey[`${product}:${r.duoarea}`] ||= []).push({ period: r.period, value: v });
  }
  const build = (product) => {
    const out = {};
    for (const [code, label] of Object.entries(EIA_REGIONS)) {
      const list = (byKey[`${product}:${code}`] || []).sort((a, b) => (a.period < b.period ? 1 : -1));
      if (!list.length) continue;
      const [cur, prev] = list;
      out[code] = {
        region: code, regionLabel: label, price: cur.value, period: cur.period,
        change: prev ? Math.round((cur.value - prev.value) * 1000) / 1000 : null, previousPeriod: prev?.period || null,
      };
    }
    return out;
  };
  const history = (byKey['EPD2D:NUS'] || []).sort((a, b) => (a.period < b.period ? -1 : 1)).slice(-12).map((p) => ({ period: p.period, price: p.value }));
  return { regions: build('EPD2D'), gasoline: build('EPMR'), history };
}

// The same EIA weekly prices, as FRED (St. Louis Fed) republishes them: the U.S. average and the five large regions.
// Used only when EIA itself cannot be reached from this server; FRED has no New England, Central Atlantic,
// Lower Atlantic or California series, so those states get their large region.
const FRED_SERIES = { NUS: ['GASDESW', 'GASREGW'], R10: ['GASDESECW', 'GASREGECW'], R20: ['GASDESMWW', 'GASREGMWW'], R30: ['GASDESGCW', 'GASREGGCW'], R40: ['GASDESRMW', 'GASREGRMW'], R50: ['GASDESWCW', 'GASREGWCW'] };
const FRED_LABELS = { ...EIA_REGIONS, R10: 'East Coast' };
const LARGE_REGION = { R1X: 'R10', R1Y: 'R10', R1Z: 'R10', R5XCA: 'R50', SCA: 'R50' };

async function fredSeries(id, apiKey, fetchImpl) {
  const url = new URL('https://api.stlouisfed.org/fred/series/observations');
  url.searchParams.set('series_id', id);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('file_type', 'json');
  url.searchParams.set('sort_order', 'desc');
  url.searchParams.set('limit', '13');
  const res = await fetchImpl(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`FRED error (${res.status}) for ${id}`);
  const body = await res.json().catch(() => null);
  return (body?.observations || []).map((o) => ({ period: o.date, value: Number(o.value) })).filter((p) => p.period && Number.isFinite(p.value));
}

async function fetchDieselFred(apiKey, fetchImpl = globalThis.fetch) {
  const regions = {};
  const gasoline = {};
  let history = [];
  const entry = (code, list) => {
    const [cur, prev] = list;
    return { region: code, regionLabel: FRED_LABELS[code], price: cur.value, period: cur.period, change: prev ? Math.round((cur.value - prev.value) * 1000) / 1000 : null, previousPeriod: prev?.period || null };
  };
  await Promise.all(Object.entries(FRED_SERIES).map(async ([code, [dieselId, gasId]]) => {
    const [d, g] = await Promise.all([fredSeries(dieselId, apiKey, fetchImpl), fredSeries(gasId, apiKey, fetchImpl).catch(() => [])]);
    if (d.length) regions[code] = entry(code, d);
    if (g.length) gasoline[code] = entry(code, g);
    if (code === 'NUS') history = d.slice(0, 12).reverse().map((x) => ({ period: x.period, price: x.value }));
  }));
  if (!regions.NUS) throw new Error('FRED returned no diesel prices');
  return { regions, gasoline, history };
}

/** The price entry for an EIA region code: its own, or its large region when only those are known. */
export function regionEntry(map, code) {
  return (code && (map?.[code] || map?.[LARGE_REGION[code]])) || null;
}

/** All EIA regions, cached. Returns { configured, regions, fetchedAt, error? }. */
export async function dieselRegions({ fetchImpl } = {}) {
  // EIA's public DEMO_KEY is used until an admin adds their own free key (it is rate limited; prices are cached 6 hours).
  const ownKey = await getSetting('eia.apiKey');
  const apiKey = ownKey || (process.env.EIA_DISABLE_DEMO_KEY === 'true' ? null : 'DEMO_KEY');
  if (!apiKey) return { configured: false, regions: {}, gasoline: {}, history: [], error: 'Add a free EIA API key in Admin → Settings → Integrations to show diesel prices.' };
  const demoAllowed = process.env.EIA_DISABLE_DEMO_KEY !== 'true';
  // demoKey: the prices came through EIA's shared key. keyRefused: the admin's own key was refused, so the shared one stood in.
  const good = () => ({ configured: true, ...cache.diesel, demoKey: !ownKey || !!cache.diesel.keyRefused });
  if (cache.diesel && cache.dieselKey === apiKey && Date.now() - cache.dieselAt < DIESEL_TTL) return good();
  const failed = (message) => {
    // Serve the last good value if we have one, and say it is stale.
    if (cache.diesel && cache.dieselKey === apiKey) return { configured: true, ...cache.diesel, error: `${message} (showing last fetched prices)` };
    return { configured: true, regions: {}, gasoline: {}, history: [], error: message };
  };
  if (cache.dieselFail && cache.dieselFail.key === apiKey && Date.now() - cache.dieselFail.at < FAIL_TTL) return failed(cache.dieselFail.message);
  if (!pending.diesel) {
    pending.diesel = (async () => {
      try {
        let data;
        let keyRefused = null;
        let viaFred = null;
        try {
          data = await fetchDiesel(apiKey, fetchImpl);
        } catch (err) {
          // A saved key that EIA refuses (mistyped, never activated, cancelled) must not blank the prices for
          // everyone: they come through the shared key, and the integration status tells the admin why.
          try {
            if (!ownKey || !demoAllowed || !/\((401|403)\)/.test(err.message)) throw err;
            data = await fetchDiesel('DEMO_KEY', fetchImpl);
            keyRefused = err.message;
          } catch (err2) {
            // EIA cannot be used from this server at all (it refuses some hosting addresses whatever the key).
            // FRED republishes the same weekly EIA prices for the U.S. and the five large regions.
            const fredKey = await getSetting('fred.apiKey');
            if (!fredKey) throw err2;
            data = await fetchDieselFred(fredKey, fetchImpl).catch(() => { throw err2; });
            viaFred = err2.message;
          }
        }
        const { regions, gasoline, history } = data;
        cache.diesel = { regions, gasoline, history, fetchedAt: new Date().toISOString(), ...(keyRefused ? { keyRefused: true } : {}), ...(viaFred ? { viaFred: true } : {}) };
        if (viaFred) markError('eia', `EIA did not accept requests from this server. Prices are the same EIA weekly figures as FRED republishes them, for the U.S. and the five large regions. ${viaFred}`);
        else if (keyRefused) markError('eia', `Your EIA API key was refused. Prices are shown through EIA's shared key until you save a working key. ${keyRefused}`);
        else markOk('eia');
        cache.dieselAt = Date.now();
        cache.dieselKey = apiKey;
        cache.dieselFail = null;
        return null;
      } catch (err) {
        markError('eia', err.message);
        // People see a plain sentence; the technical reason stays in the integration status for administrators.
        const refused = /\((401|403|429)\)/.test(err.message);
        const message = refused && !ownKey
          ? 'Diesel prices are not available right now. The shared EIA key was refused. An administrator can add a free EIA API key in Admin, Settings, Integrations.'
          : refused ? 'Diesel prices are not available right now. EIA refused the API key. An administrator can check it in Admin, Settings, Integrations.'
            : 'Diesel prices are not available right now. EIA did not answer. They are tried again in a few minutes.';
        cache.dieselFail = { key: apiKey, at: Date.now(), message };
        return message;
      } finally {
        pending.diesel = null;
      }
    })();
  }
  const error = await pending.diesel;
  if (error) return failed(error);
  return good();
}

export async function dieselForState(state, opts) {
  const d = await dieselRegions(opts);
  const code = state ? regionForState(state) : 'NUS';
  const r = regionEntry(d.regions, code) || d.regions.NUS || null;
  return {
    configured: d.configured,
    price: r?.price ?? null, change: r?.change ?? null, period: r?.period ?? null,
    region: r?.region ?? code, regionLabel: r?.regionLabel ?? (code ? EIA_REGIONS[code] : null),
    source: d.viaFred ? 'EIA, through FRED' : 'EIA', sourceUrl: EIA_SOURCE_URL,
    ...(d.error ? { error: d.error } : {}),
  };
}

/** Active (USDOT status A) carriers per state from the FMCSA census, cached 24h. */
export async function carriersByState({ fetchImpl } = {}) {
  if (cache.census && Date.now() - cache.censusAt < CENSUS_TTL) return cache.census;
  const failed = (message) => {
    if (cache.census) return { ...cache.census, error: `${message} (showing last fetched counts)` };
    return { items: [], source: 'FMCSA Company Census', sourceUrl: CENSUS_SOURCE_URL, fetchedAt: null, error: message };
  };
  if (cache.censusFail && Date.now() - cache.censusFail.at < FAIL_TTL) return failed(cache.censusFail.message);
  if (!pending.census) {
    pending.census = (async () => {
      try {
        const rows = await census.query({ $select: 'phy_state,count(*) as n', $where: "status_code='A'", $group: 'phy_state', $order: 'n DESC', $limit: '100' }, fetchImpl);
        const items = rows
          .map((r) => ({ state: String(r.phy_state || '').toUpperCase(), count: Number(r.n) || 0 }))
          // US states and DC only (the census also lists territories and Canadian/Mexican addresses).
          .filter((r) => STATES[r.state] && r.count > 0);
        cache.census = { items, source: 'FMCSA Company Census', sourceUrl: CENSUS_SOURCE_URL, fetchedAt: new Date().toISOString() };
        cache.censusAt = Date.now();
        cache.censusFail = null;
        markOk('fmcsa');
        return null;
      } catch (err) {
        markError('fmcsa', err.message);
        cache.censusFail = { at: Date.now(), message: err.message };
        return err.message;
      } finally {
        pending.census = null;
      }
    })();
  }
  const error = await pending.census;
  return error ? failed(error) : cache.census;
}
