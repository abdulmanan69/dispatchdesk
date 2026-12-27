// Help Center: How to use Find carriers. Search, lookup and save answers are fictional fixtures (see _leadsA.mjs):
// the local server is never asked, so it never calls FMCSA and nothing is saved.
import { open } from '../lib.mjs';
import { CARRIERS, mock, guard } from './_leadsA.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
await guard(ctx);

const like = (name) => CARRIERS.find((c) => c.companyName === name);
const iso = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
const ACTIVE = { status: 'active', label: 'Authority active · insurance on file' };
const row = (base, over) => {
  const c = like(base);
  return { companyName: c.companyName, dbaName: null, dotNumber: c.dotNumber, mcNumber: c.mcNumber, phone: c.phone, email: c.email, city: c.city, state: 'GA',
    fleetSize: c.fleetSize, equipment: 'dry_van', authorityStatus: 'active', authority: ACTIVE, authorityDate: iso(c.mcAgeDays || 60), score: c.score, tier: c.tier,
    signals: c.signals, scoreReasons: c.scoreReasons, existsInCrm: false, existingId: null, teamClaims: [], operatingStatus: c.operatingStatus, ...over };
};
const ROWS = [
  row('PECAN HOLLOW TRANSPORT', { email: 'jerome@pecan.test', city: 'ALBANY' }),
  row('CEDAR FORK TRUCKING LLC', { email: 'luis@cedarfork.test', city: 'MACON', existsInCrm: true, existingId: 'demo-cedar' }),
  row('SAWGRASS EXPRESS LLC', { email: 'kevin@sawgrass.test', city: 'VALDOSTA' }),
  row('RIVERBEND REEFER LLC', { email: 'hannah@riverbend.test', city: 'SAVANNAH', equipment: 'reefer' }),
  row('COPPER GATE HAULING LLC', { companyName: 'OCONEE GATE HAULING LLC', dotNumber: '5847102', mcNumber: '2107311', city: 'ATHENS', phone: '(706) 555-0142', email: 'office@oconee.test', equipment: 'flatbed' }),
  row('STONE CREEK CARRIERS INC', { companyName: 'FLINT CREEK CARRIERS INC', dotNumber: '5849236', mcNumber: '2108054', city: 'COLUMBUS', phone: '(706) 555-0167', email: 'ops@flintcreek.test', equipment: '' }),
  row('HIGH PLAINS ROUTE CO', { companyName: 'PINE BARREN ROUTE CO', dotNumber: '5851478', mcNumber: '2109620', city: 'WAYCROSS', phone: '(912) 555-0183', email: null }),
  row('TRI-RIVER CARRIERS LLC', { companyName: 'TWIN FORKS CARRIERS LLC', dotNumber: '5853390', mcNumber: '2110477', city: 'ROME', phone: '(706) 555-0191', email: 'owner@twinforks.test' }),
];
const INACTIVE = row('LONE OAK FREIGHT LLC', { companyName: 'ALTAMAHA FREIGHT LLC', dotNumber: '5839914', mcNumber: '2106388', city: 'JESUP', phone: '(912) 555-0126', email: 'altamaha@freightmail.test',
  authorityStatus: 'inactive', authority: { status: 'inactive', label: 'Authority inactive (FMCSA licensing)' }, authorityDate: iso(410), fleetSize: 3, operatingStatus: 'NOT AUTHORIZED' });
const saved = new Set();
let seqName = null;
await mock(ctx, 'GET', /\/api\/discovery\/search\?/, () => ({
  items: ROWS.map((r) => (saved.has(r.dotNumber) ? { ...r, existsInCrm: true, existingId: `demo-${r.dotNumber}` } : r)),
  source: 'FMCSA Company Census (public)', retrievedAt: new Date().toISOString(), offset: 0, limit: 50, hasMore: true,
  hiddenInactive: 6, hiddenUnverified: 0, hiddenByFilters: 3, hiddenReasons: { sharedContact: 2, filtered: 1, unsafe: 0, addressMill: 0, linkedInactive: 0 }, authorityError: null, note: null,
}));
await mock(ctx, 'GET', /\/api\/discovery\/lookup\?/, (req) => {
  const u = new URL(req.url());
  const mc = (u.searchParams.get('mc') || '').replace(/\D/g, '');
  const rec = mc === INACTIVE.mcNumber ? INACTIVE : ROWS[3];
  return { record: rec, sources: ['fmcsa_census', 'fmcsa_licensing'], retrievedAt: new Date().toISOString() };
});
await mock(ctx, 'POST', /\/api\/discovery\/save$/, (req) => {
  const b = JSON.parse(req.postData() || '{}');
  const dots = b.dotNumbers || [];
  if (dots.includes(INACTIVE.dotNumber) && !b.allowInactive) {
    return { requested: 1, created: 0, skipped: 0, notFound: 0, limited: 0, inactiveAuthority: 1, unverified: 0, ids: [],
      items: [{ dotNumber: INACTIVE.dotNumber, id: null, status: 'inactive_authority', companyName: INACTIVE.companyName, authority: INACTIVE.authority }] };
  }
  dots.forEach((d) => saved.add(d));
  return { requested: dots.length, created: dots.length, skipped: 0, notFound: 0, limited: 0, inactiveAuthority: 0, unverified: 0, ids: dots.map((d) => `demo-${d}`),
    items: dots.map((d) => ({ dotNumber: d, id: `demo-${d}`, status: 'created' })),
    ...(b.sequenceId ? { enrolled: dots.length, sequence: { id: b.sequenceId, name: seqName } } : {}) };
});

const wide = (h) => page.setViewportSize({ width: 2040, height: h });   // pages are full width now: the results table needs about 1400 px to show every column
await page.setViewportSize({ width: 1120, height: 1500 });
await s.go('/app/discover');
const main = page.locator('main');
const searchCard = s.card(page.getByRole('heading', { name: 'Search the census' }));
const lookupCard = s.card(page.getByRole('heading', { name: 'Quick lookup' }));
const resultsCard = () => s.card(page.getByRole('heading', { name: /^(Results|FMCSA Company Census)/ }));
await page.getByText('Search live FMCSA data').waitFor();
await page.waitForTimeout(500);
const mb = await s.box(main); const lb = await s.box(lookupCard);
await s.snap('01-find-carriers-page', { clip: { x: mb.x, y: mb.y, w: mb.w, h: lb.y + lb.h + 24 - mb.y }, pad: 0, marks: [
  [1, page.getByText(/FMCSA Company Census \(public\): available/)],
  [2, searchCard],
  [3, lookupCard],
  [4, resultsCard()],
] });

// The search form
const field = (label) => searchCard.getByLabel(label, { exact: true });
await s.pick(field('State'), 'GA');
await field('Trucks max').fill('5');
await field('Registered ≤ months ago').fill('12');
await s.pick(field('Order'), /Best leads first/);
const checks = searchCard.getByLabel('Active authority only').locator('xpath=ancestor::div[contains(@class,"space-y")][1]');
const sb = await s.box(searchCard); const cb = await s.box(checks);
await s.snap('02-search-fields', { clip: { x: sb.x, y: sb.y, w: sb.w, h: cb.y + cb.h + 16 - sb.y }, pad: 24, marks: [
  [1, [field('State'), field('City')]],
  [2, field('Company name contains')],
  [3, [field('USDOT'), field('MC')]],
  [4, [field('Trucks min'), field('Trucks max')]],
  [5, [field('Registered ≥ months ago'), field('Registered ≤ months ago')]],
  [6, field('Order')],
  [7, checks],
] });

// Lead filters and the Find leads button
const leadTitle = searchCard.getByText(/^Lead filters/).first();
const find = searchCard.getByRole('button', { name: 'Find leads' });
await searchCard.getByRole('button', { name: /^Contact quality/ }).click();
await page.waitForTimeout(300);
await searchCard.getByLabel('Leave out shared contacts').check();
await searchCard.getByRole('button', { name: /^Contact quality/ }).click();
await page.waitForTimeout(300);
const tb = await s.box(leadTitle); const fb = await s.box(find);
await s.snap('03-lead-filters', { clip: { x: sb.x, y: tb.y - 12, w: sb.w, h: fb.y + fb.h + 16 - (tb.y - 12) }, pad: 24, marks: [
  [1, leadTitle],
  [2, searchCard.getByRole('button', { name: /^Contact quality/ })],
  [3, find],
] });

// Results
await wide(1750);
await find.click();
await page.locator('tbody').getByText('PECAN HOLLOW TRANSPORT').waitFor();
await page.waitForTimeout(600);
const res = resultsCard();
const tr = res.locator('tbody tr');
await s.snap('04-results', { clip: res, marks: [
  [1, tr.nth(0).locator('td').nth(1)],
  [2, tr.nth(0).locator('td').nth(2)],
  [3, tr.nth(0).locator('td').nth(3)],
  [4, [tr.nth(0).locator('td').nth(4), tr.nth(0).locator('td').nth(5)]],
  [5, [tr.nth(0).locator('td').nth(6), tr.nth(0).locator('td').nth(7), tr.nth(0).locator('td').nth(8)]],
  [6, [tr.nth(0).locator('td').nth(9), tr.nth(0).locator('td').nth(10)]],
  [7, tr.nth(1).getByText('In your list')],
  [8, tr.nth(0).getByRole('button', { name: /Check/ })],
] });
await s.snap('05-notices-and-pages', { clip: res, marks: [
  [1, res.getByText(/carriers hidden: authority not active/)],
  [2, res.getByText(/hidden by filters/)],
  [3, res.getByText(/Equipment is inferred/)],
  [4, res.getByRole('button', { name: 'Next' }).locator('xpath=..')],
] });

// Tick rows, pick a sequence, save
for (const i of [0, 2, 3]) await tr.nth(i).getByRole('checkbox').check();
const seq = res.getByLabel('Add to sequence');
await seq.waitFor();
await seq.click(); await page.waitForTimeout(250);
const opt = await page.getByRole('option').nth(1).textContent();
seqName = opt.replace(/^Add to /, '').trim();
await page.getByRole('option').nth(1).click();
await page.waitForTimeout(300);
const saveBtn = res.getByRole('button', { name: /^Save 3 and add to sequence/ });
const rb = await s.box(res); const r4 = await s.box(tr.nth(4));
await s.snap('06-select-and-save', { clip: { x: rb.x, y: rb.y, w: rb.w, h: r4.y - rb.y }, pad: 24, marks: [
  [1, [tr.nth(0).getByRole('checkbox'), tr.nth(2).getByRole('checkbox'), tr.nth(3).getByRole('checkbox')]],
  [2, res.locator('thead').getByRole('checkbox')],
  [3, seq],
  [4, saveBtn],
] });
await saveBtn.click();
await res.getByText(/carriers added to/).waitFor();
await page.waitForTimeout(900);
const r3 = await s.box(tr.nth(3));
await s.snap('07-added-to-sequence', { clip: { x: rb.x, y: rb.y, w: rb.w, h: r3.y + r3.h - rb.y }, pad: 24, marks: [
  [1, res.getByText(/carriers added to/)],
  [2, res.getByRole('button', { name: 'Dismiss' })],
  [3, res.getByRole('link', { name: 'Start' }).or(res.getByRole('button', { name: 'Start' })).first()],
  [4, tr.nth(0).getByText('In your list')],
] });

// Quick lookup
await page.setViewportSize({ width: 1120, height: 2000 });
await page.waitForTimeout(600);
await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('*').forEach((e) => { if (e.scrollLeft) e.scrollLeft = 0; }); });
await main.evaluate((m) => m.scrollTo(0, 0));
await page.waitForTimeout(300);
const q = lookupCard.getByLabel('USDOT or MC number');
await q.fill(`MC-${INACTIVE.mcNumber}`);
await lookupCard.getByRole('button', { name: 'Look up' }).click();
await lookupCard.getByText(INACTIVE.companyName).waitFor();
await page.waitForTimeout(400);
await s.snap('08-quick-lookup', { clip: lookupCard, pad: 24, marks: [
  [1, q],
  [2, lookupCard.getByRole('button', { name: 'Look up' })],
  [3, lookupCard.getByText(INACTIVE.companyName).locator('xpath=..')],
  [4, lookupCard.getByRole('button', { name: 'Save to my list' })],
] });
await page.setViewportSize({ width: 1120, height: 860 });
await main.evaluate((m) => m.scrollTo(0, 0));
await lookupCard.getByRole('button', { name: 'Save to my list' }).click();
const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog')).first();
await dlg.waitFor();
await page.waitForTimeout(400);
await s.snap('09-authority-not-active', { clip: dlg, pad: 40, marks: [
  [1, dlg.getByText(/A carrier cannot haul/)],
  [2, dlg.getByRole('button', { name: 'Save anyway' })],
  [3, dlg.getByRole('button', { name: 'Cancel' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await s.close();
process.exit(process.exitCode || 0);
