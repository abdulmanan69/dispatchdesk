// Shared setup for the Leads (part 2) help articles: opens the demo app and answers every request that would read live
// outside data (EIA fuel prices, FMCSA census, weather, holidays, FMCSA profile) with fictional sample data in the
// shape the server returns. The local API is never asked for those, so the demo server contacts nobody.
// Demo data comes from _leadsB-seed.mjs (run it first on the batch's database copy).
import fs from 'node:fs';
import { open } from '../lib.mjs';
const geo = await import('file:///D:/dispatch/server/src/services/market/geo.js');
const FMCSA = JSON.parse(fs.readFileSync(new URL('./_leadsB-fmcsa.json', import.meta.url), 'utf8'));

export const HERO = { name: 'MESQUITE FLATS TRANSPORT LLC', dot: '5826431', mc: '2132085' };

// ───────── market fixtures (fictional)
const EIA_URL = 'https://www.eia.gov/petroleum/gasdiesel/';
const PERIOD = '2026-12-21';
// region: [diesel, change, gasoline, change]
const REG = {
  NUS: [3.684, -0.018, 2.931, -0.024],
  R1X: [3.912, -0.011, 3.101, -0.024], R1Y: [3.958, -0.014, 3.188, -0.019], R1Z: [3.596, -0.022, 2.874, -0.031],
  R20: [3.641, -0.019, 2.912, -0.027], R30: [3.412, -0.021, 2.661, -0.022], R40: [3.705, 0.006, 2.948, -0.008],
  R50: [4.316, -0.012, 3.902, -0.015], R5XCA: [3.952, -0.009, 3.354, -0.011], SCA: [4.698, -0.016, 4.512, -0.018],
};
const HIST = [3.792, 3.781, 3.774, 3.76, 3.748, 3.755, 3.741, 3.726, 3.719, 3.708, 3.702, 3.684];
const weeks = HIST.map((_, i) => new Date(Date.parse('2026-10-05T12:00:00Z') + i * 7 * 864e5).toISOString().slice(0, 10));
const region = (code, k) => ({ region: code, regionLabel: geo.EIA_REGIONS[code], price: REG[code][k], period: PERIOD, change: REG[code][k + 1], previousPeriod: '2026-12-14' });
const regionKeys = Object.keys(geo.EIA_REGIONS).filter((k) => k !== 'NUS');
const FETCHED = new Date(Date.now() - 3 * 36e5).toISOString();
const CENSUS_ROWS = 'TX 112406,CA 98215,FL 71830,IL 46210,GA 41120,PA 33980,OH 31450,NY 30870,NJ 27640,NC 26990,MI 22310,IN 21870,TN 21140,MO 18760,WI 17020,MN 16840,AZ 16110,VA 15930,WA 15460,AL 13870,KY 12990,IA 12850,SC 12730,LA 12290,OK 12170,CO 11980,MD 11870,AR 10360,MS 9820,MA 9640,KS 9530,OR 9410,NE 8420,UT 8130,NV 7210,ID 5730,NM 5480,CT 5110,MT 4920,ND 4560,WV 4370,SD 4180,ME 3220,NH 2980,WY 2870,DE 2410,VT 1530,AK 1480,HI 1360,RI 1260,DC 520';
const CENSUS = {
  items: CENSUS_ROWS.split(',').map((r) => { const [state, n] = r.split(' '); return { state, count: +n }; }),
  source: 'FMCSA Company Census', sourceUrl: 'https://data.transportation.gov/Trucking-and-Motorcoaches/Motor-Carrier-Registrations-Census-Files/az4n-8mr2', fetchedAt: FETCHED,
};
const dieselFor = (state) => {
  const code = state ? geo.regionForState(state) : 'NUS';
  const r = REG[code] ? region(code, 0) : region('NUS', 0);
  return { configured: true, price: r.price, change: r.change, period: r.period, region: r.region, regionLabel: r.regionLabel, source: 'EIA', sourceUrl: EIA_URL };
};
const NWS = 'https://alerts.weather.gov/';
const inHours = (h) => new Date(Date.now() + h * 36e5).toISOString();
const ALERTS = [
  { id: 'demo-1', event: 'Winter Weather Advisory', severity: 'Moderate', urgency: 'Expected', state: 'TN', areaDesc: 'Cumberland; Putnam; White; Overton; Fentress', expires: inHours(14) },
  { id: 'demo-2', event: 'Dense Fog Advisory', severity: 'Minor', urgency: 'Expected', state: 'TX', areaDesc: 'Brazos; Burleson; Grimes; Madison; Robertson', expires: inHours(5) },
  { id: 'demo-3', event: 'Wind Advisory', severity: 'Moderate', urgency: 'Expected', state: 'TX', areaDesc: 'Potter; Randall; Armstrong; Carson; Deaf Smith', expires: inHours(9) },
  { id: 'demo-4', event: 'Severe Thunderstorm Watch', severity: 'Severe', urgency: 'Future', state: 'LA', areaDesc: 'Caddo; Bossier; De Soto; Webster; Red River', expires: inHours(6) },
  { id: 'demo-5', event: 'Flood Advisory', severity: 'Minor', urgency: 'Expected', state: 'GA', areaDesc: 'Lowndes; Brooks; Echols; Lanier', expires: inHours(8) },
];
const HOLIDAYS = {
  items: [
    { date: '2027-01-01', name: "New Year's Day", note: 'Shippers and receivers mostly closed; tight capacity the week before.' },
    { date: '2027-01-18', name: 'Martin Luther King, Jr. Day', note: null },
    { date: '2027-05-31', name: 'Memorial Day', note: 'Start of produce season; capacity tightens the week before.' },
  ],
  source: 'Nager.Date', sourceUrl: 'https://date.nager.at/', fetchedAt: FETCHED,
};
// Without the optional free keys: the answers of live.js truckTonnage() and usdaTruckRates().
const INDICATORS = {
  truckTonnage: { configured: false, series: 'TRUCKD11', title: 'Truck tonnage index (ATA, seasonally adjusted)', source: 'FRED, St. Louis Fed', sourceUrl: 'https://fred.stlouisfed.org/series/TRUCKD11', points: [], error: 'Add a free FRED API key in Admin → Settings → Integrations.' },
  usdaTruckRates: { configured: false, title: 'Fruit and vegetable truck rate report', source: 'USDA AMS Market News', sourceUrl: 'https://www.ams.usda.gov/mnreports/fvwtrk.pdf', rows: [], error: 'Optional: add a free USDA My Market News API key to show these rates here. The weekly PDF is free to open.', pdfUrl: 'https://www.ams.usda.gov/mnreports/fvwtrk.pdf' },
};
const src = (id, name, provides, terms, key, keyUrl, state) => ({ id, name, provides, terms, ...(keyUrl ? { keyUrl } : {}), key, needsKey: !!key, state, lastOkAt: state === 'connected' ? FETCHED : null, lastError: null });
const SOURCES = { items: [
  src('eia', 'EIA weekly fuel prices', 'Diesel and gasoline, by region, weekly', 'https://www.eia.gov/opendata/', 'eia.apiKey', 'https://www.eia.gov/opendata/register.php', 'connected'),
  src('fmcsa', 'FMCSA Company Census', 'Active carriers per state', 'https://data.transportation.gov/', null, null, 'connected'),
  src('photon', 'Photon geocoder (OpenStreetMap)', 'City and address search', 'https://photon.komoot.io/', null, null, 'connected'),
  src('osrm', 'OSRM routing (public demo server)', 'Road miles and drive time', 'https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server', null, null, 'ready'),
  src('openmeteo', 'Open-Meteo', 'Current weather at a point', 'https://open-meteo.com/en/terms', null, null, 'connected'),
  src('nws', 'National Weather Service', 'Active weather alerts', 'https://www.weather.gov/documentation/services-web-api', null, null, 'connected'),
  src('nager', 'Nager.Date', 'U.S. public holidays', 'https://date.nager.at/', null, null, 'connected'),
  src('fred', 'FRED, St. Louis Fed', 'ATA truck tonnage index', 'https://fred.stlouisfed.org/docs/api/terms_of_use.html', 'fred.apiKey', 'https://fred.stlouisfed.org/docs/api/api_key.html', 'needs_key'),
  src('usda', 'USDA AMS truck rates', 'Refrigerated produce truck rates by shipping area', 'https://mymarketnews.ams.usda.gov/mymarketnews-api', 'usda.marsApiKey', 'https://mymarketnews.ams.usda.gov/mymarketnews-api', 'needs_key'),
] };

/** Opens the app like lib.mjs open(), with the outside-data answers above in place. */
export async function openB(opts) {
  const s = await open(opts);
  const { ctx, page } = s;
  // The floating dock (call pill, AI, Map; bottom right) sits on top of cropped cards: hidden unless openB({ dock: true }).
  if (!opts.dock) await ctx.addInitScript(() => { const add = () => { const st = document.createElement('style'); st.textContent = 'div.fixed.z-40.flex-col.items-end{display:none!important}'; document.documentElement.appendChild(st); }; if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add); });
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const local = async (path) => (await ctx.request.get(`${s.BASE}${path}`)).json();
  const manualRates = async () => (await local('/api/market/spot-rates')).manual;
  const mine = async () => {
    const by = {};
    for (const c of (await local('/api/carriers?pageSize=200')).items) if (c.state) by[c.state] = (by[c.state] || 0) + 1;
    return Object.entries(by).map(([state, count]) => ({ state, count })).sort((a, b) => b.count - a.count);
  };
  // POST /api/market/trip with the server's own formulas (routes/market.js), diesel from the fixture above.
  const trip = async (req) => {
    const body = { mpg: 6.5, tankGallons: 150, equipment: 'van', ...req.postDataJSON() };
    const places = body.stops.map((x) => (typeof x === 'string' ? x : x.place));
    const points = places.map(geo.locate);
    const states = points.map((p) => p?.state || null);
    const legs = [];
    for (let i = 1; i < states.length; i++) {
      const a = points[i - 1], b = points[i];
      legs.push({ from: places[i - 1], to: places[i], fromState: a.state, toState: b.state, miles: Math.round(geo.haversineMiles([a.lat, a.lon], [b.lat, b.lon]) * geo.ROAD_FACTOR), precision: a.precision === 'city' && b.precision === 'city' ? 'city' : 'state' });
    }
    const estimated = legs.reduce((n, l) => n + l.miles, 0);
    const miles = body.miles ?? estimated;
    const d = dieselFor(states[0]);
    const price = d.price;
    const gallons = miles / body.mpg;
    const fuelCost = Math.round(gallons * price * 100) / 100;
    const manual = await manualRates();
    const ratePerMile = body.ratePerMile ?? manual?.[body.equipment] ?? null;
    const revenue = ratePerMile != null ? Math.round(miles * ratePerMile * 100) / 100 : null;
    return {
      stops: places.map((p, i) => ({ place: p, state: states[i], precision: points[i].precision, lat: points[i].lat, lon: points[i].lon })),
      legs, miles, estimatedMiles: estimated, estimate: body.miles == null,
      method: body.miles == null ? `Straight-line distance × ${geo.ROAD_FACTOR} road factor, between city centers when the city is known, otherwise state centers. Enter real miles for an exact cost.` : 'Miles entered by you',
      mpg: body.mpg, tankGallons: body.tankGallons, gallons: Math.round(gallons * 10) / 10, dieselPrice: price, priceSource: `EIA ${d.regionLabel}, week of ${d.period}`, fuelCost, equipment: body.equipment,
      ratePerMile, rateSource: body.ratePerMile != null ? 'entered' : ratePerMile != null ? `Your ${body.equipment} rate · ${manual.updatedAt.slice(0, 10)}` : null,
      revenue, afterFuel: revenue != null ? Math.round((revenue - fuelCost) * 100) / 100 : null,
      fuelShare: revenue ? Math.round((fuelCost / revenue) * 1000) / 1000 : null,
      fuelCostPerMile: Math.round((price / body.mpg) * 1000) / 1000, fuelStops: Math.max(0, Math.ceil(gallons / body.tankGallons) - 1),
    };
  };
  await ctx.route(/\/api\/(market|carrier-profile)\//, async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const p = u.pathname;
    const m = req.method();
    if (m === 'GET' && p === '/api/market/summary') {
      return json(route, {
        diesel: { configured: true, national: { price: REG.NUS[0], change: REG.NUS[1], period: PERIOD }, regions: regionKeys.map((k) => region(k, 0)), history: HIST.map((price, i) => ({ period: weeks[i], price })), source: 'EIA', sourceUrl: EIA_URL, fetchedAt: FETCHED },
        gasoline: { configured: true, national: { price: REG.NUS[2], change: REG.NUS[3], period: PERIOD }, regions: regionKeys.map((k) => region(k, 2)), product: 'Regular gasoline', source: 'EIA', sourceUrl: EIA_URL },
        carriersByState: CENSUS, mine: await mine(), spotRates: { available: false, manual: await manualRates(), link: 'https://www.dat.com/trendlines' },
      });
    }
    if (m === 'GET' && p === '/api/market/diesel') return json(route, dieselFor(u.searchParams.get('state')));
    if (m === 'POST' && p === '/api/market/trip') return json(route, await trip(req));
    if (m === 'GET' && p === '/api/market/alerts') {
      const q = u.searchParams.get('states');
      const states = (q ? q.split(',') : (await mine()).map((x) => x.state).slice(0, 10)).map((x) => x.toUpperCase()).sort().slice(0, 15);
      const items = ALERTS.filter((a) => states.includes(a.state));
      return json(route, { states, items, total: items.length, source: 'National Weather Service', sourceUrl: NWS });
    }
    if (m === 'GET' && p === '/api/market/holidays') return json(route, HOLIDAYS);
    if (m === 'GET' && p === '/api/market/indicators') return json(route, INDICATORS);
    if (m === 'GET' && p === '/api/market/sources') return json(route, SOURCES);
    if (m === 'GET' && p === '/api/market/geocode') {
      const q = (u.searchParams.get('q') || '').toLowerCase();
      const hit = geo.locate(q.includes(',') ? q : `${q}, tn`);
      const items = q.startsWith('nash') ? [{ label: 'Nashville, TN', city: 'Nashville', state: 'TN', lat: 36.163, lng: -86.781, precision: 'city', source: 'photon' }, { label: 'Nashville, GA', city: 'Nashville', state: 'GA', lat: 31.207, lng: -83.25, precision: 'city', source: 'photon' }, { label: 'Nashville, NC', city: 'Nashville', state: 'NC', lat: 35.974, lng: -77.965, precision: 'city', source: 'photon' }]
        : hit ? [{ label: q, city: null, state: hit.state, lat: hit.lat, lng: hit.lon, precision: hit.precision, source: 'photon' }] : [];
      return json(route, { items, source: 'photon', attribution: 'Data © OpenStreetMap contributors, ODbL' });
    }
    if (m === 'GET' && p === '/api/market/weather') {
      return json(route, {
        lat: Number(u.searchParams.get('lat')), lng: Number(u.searchParams.get('lng')),
        current: { tempF: 41, description: 'Overcast', windMph: 12, gustMph: 21, observedAt: new Date(Date.now() - 20 * 60000).toISOString().slice(0, 19) },
        alerts: [{ id: 'demo-w1', event: 'Winter Weather Advisory', severity: 'Moderate' }], source: 'Open-Meteo, National Weather Service', attribution: 'Weather data by Open-Meteo.com (CC BY 4.0)', errors: [],
      });
    }
    if (m === 'GET' && p === '/api/market/states' || p === '/api/market/spot-rates') return route.fallback();
    // FMCSA profile of the demo carrier (fictional, built with the server's own assembly functions)
    const now = new Date(Date.now() - 20 * 60000).toISOString();
    if (m === 'GET' && /^\/api\/carrier-profile\/carrier\//.test(p)) return json(route, { profile: { ...FMCSA.profile, fetchedAt: now }, stored: true });
    if (m === 'GET' && p === `/api/carrier-profile/dot/${HERO.dot}/inspections`) return json(route, { report: FMCSA.report });
    if (m === 'GET' && p === `/api/carrier-profile/dot/${HERO.dot}/related`) return json(route, { related: FMCSA.related });
    return json(route, { error: { message: 'Outside data is not fetched for help screenshots' } }, 503);
  });

  /** The id of a carrier in the demo workspace, by name. */
  s.carrierId = async (name) => (await local(`/api/carriers?q=${encodeURIComponent(name)}`)).items.find((c) => c.companyName === name)?.id;
  /** The table row of a carrier on the Carrier list. */
  s.row = (name) => page.locator('table tbody tr').filter({ hasText: name });
  /** Scrolls an element into the middle of the page. */
  s.center = async (loc) => { await loc.first().evaluate((el) => el.scrollIntoView({ block: 'center' })); await page.waitForTimeout(300); };
  s.top = async (loc, gap = 90) => { await loc.first().evaluate((el, g) => { const m = el.closest('main') || document.scrollingElement; m.scrollTop += el.getBoundingClientRect().top - g; }, gap); await page.waitForTimeout(300); };
  return s;
}
