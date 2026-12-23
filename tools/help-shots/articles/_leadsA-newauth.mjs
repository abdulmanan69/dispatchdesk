// Fixtures for the New authority and readiness report Help Center pictures (leadsA). Every answer is fictional and is
// given in the browser: the local server is never asked, so it never calls FMCSA and nothing is saved.
import { NA_ROWS, censusRecord, licensing, milestoneRow, addDate } from 'file:///D:/dispatch/dispatchdesk-tutorials/03-new-authority-truck-posts/data.mjs';
import { mock } from './_leadsA.mjs';
const { buildReadiness, readinessText } = await import('file:///D:/dispatch/server/src/services/carriers/readiness.js');
export { NA_ROWS };

const NOW = new Date();
const WINDOW_DAYS = { new7: [7, 0], new30: [30, 0], new90: [90, 0], new180: [180, 0], turning90: [90, 83], turning180: [180, 173] };
const WINDOW_LABEL = { new7: 'Registered in the last 7 days', new30: 'Registered in the last 30 days', new90: 'Registered in the last 90 days', new180: 'Registered in the last 180 days', turning90: 'Reaching 90 days in the next 7 days', turning180: 'Reaching 180 days in the next 7 days' };
const CARGO = { crgo_genfreight: 'General freight', crgo_household: 'Household goods', crgo_metalsheet: 'Metal/sheets/coils', crgo_motoveh: 'Motor vehicles', crgo_logpole: 'Logs/poles/lumber', crgo_bldgmat: 'Building materials',
  crgo_machlrg: 'Machinery/large objects', crgo_produce: 'Fresh produce', crgo_liqgas: 'Liquids/gases', crgo_coldfood: 'Refrigerated food', crgo_beverages: 'Beverages', crgo_paperprod: 'Paper products' };
export const MINE_DOT = NA_ROWS.find((r) => r.name === 'IRON MESA LOGISTICS LLC').dot;   // already "In your list"
export const TEAM_DOT = NA_ROWS.find((r) => r.name === 'PALO DURO EXPRESS LLC').dot;      // a teammate has it
export const TEAMMATE = 'Jordan Reyes';

/** Installs the answers; `mine` is the set of USDOTs shown as "In your list" (grows when the page adds carriers). */
export async function install(ctx, { seqName = () => null } = {}) {
  const mine = new Set([MINE_DOT]);
  const claims = (r) => (r.dot === TEAM_DOT && !mine.has(r.dot) ? [{ ownerName: TEAMMATE, assignedToName: null, stage: { name: 'Prospecting' }, lastContactedAt: new Date(NOW - 2 * 864e5).toISOString() }] : []);
  await mock(ctx, 'GET', /\/api\/authority-kit\/milestones\?/, (req) => {
    const q = new URL(req.url()).searchParams;
    const win = WINDOW_DAYS[q.get('window')] ? q.get('window') : 'new30';
    const [from, to] = WINDOW_DAYS[win];
    const rows = q.get('state') === 'TX' ? NA_ROWS.filter((r) => r.days <= from && r.days >= to && (q.get('hasEmail') !== 'true' || r.email)) : [];
    const day0 = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), NOW.getUTCDate()));
    return {
      items: rows.map((r) => ({ ...milestoneRow(r, NOW), existsInCrm: mine.has(r.dot), existingId: mine.has(r.dot) ? `demo-${r.dot}` : null, teamClaims: claims(r) })),
      window: { key: win, label: WINDOW_LABEL[win], from: new Date(day0 - from * 864e5).toISOString(), to: to ? new Date(day0 - to * 864e5).toISOString() : null },
      newestRecord: q.get('state') === 'TX' ? addDate(Math.min(...NA_ROWS.map((r) => r.days)), NOW).toISOString() : null,
      source: 'FMCSA Company Census (public)', retrievedAt: NOW.toISOString(), note: null, offset: 0, limit: 50, hasMore: false,
      milestones: Object.entries(WINDOW_LABEL).map(([key, label]) => ({ key, label })),
      cargoOptions: Object.entries(CARGO).map(([value, label]) => ({ value, label })), equipmentOptions: [],
    };
  });
  await mock(ctx, 'GET', /\/api\/authority-kit\/readiness\//, (req) => {
    const dot = decodeURIComponent(new URL(req.url()).pathname.split('/').pop());
    const r = NA_ROWS.find((x) => x.dot === dot);
    const report = buildReadiness(censusRecord(r, NOW), null, { now: NOW, qcConfigured: false, qcError: null, censusRetrievedAt: NOW, qcRetrievedAt: null, licensing: licensing(r) });
    return { ...report, crm: { existsInCrm: mine.has(dot), carrierId: mine.has(dot) ? `demo-${dot}` : null, teamClaims: claims(r) }, text: readinessText(report) };
  });
  await mock(ctx, 'POST', /\/api\/authority-kit\/claim$/, (req) => {
    const b = JSON.parse(req.postData() || '{}');
    if (b.dotNumbers.includes(TEAM_DOT) && !b.force) return { __status: 409, error: `${TEAMMATE} already has this carrier. Check with them before adding.` };
    b.dotNumbers.forEach((d) => mine.add(d));
    return { requested: b.dotNumbers.length, created: b.dotNumbers.length, skipped: 0, notFound: 0, limited: 0, inactiveAuthority: 0, unverified: 0, ids: b.dotNumbers.map((d) => `demo-${d}`),
      items: b.dotNumbers.map((d) => ({ dotNumber: d, id: `demo-${d}`, status: 'created' })),
      ...(b.sequenceId ? { enrolled: b.dotNumbers.length, sequence: { id: b.sequenceId, name: seqName() } } : {}) };
  });
  return { mine };
}
