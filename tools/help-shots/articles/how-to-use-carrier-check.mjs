// Help Center: How to use Carrier check. Every FMCSA answer is a fictional fixture (_leadsA-fmcsa.mjs).
//   LEADSA_DB=<demo copy> node how-to-use-carrier-check.mjs <port> <out>
import { open } from '../lib.mjs';
import { mock, guard, tall, normal } from './_leadsA.mjs';
import { HERO, buildFixtures, otherRows, parseCheckQuery } from './_leadsA-fmcsa.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
const F = buildFixtures({ now: new Date(), crmId: null });
const others = otherRows();
await guard(ctx);
await mock(ctx, 'GET', /\/api\/carrier-profile\/search\?/, (req) => {
  const q = new URL(req.url()).searchParams.get('q');
  const parsed = parseCheckQuery(q);
  return { query: parsed, items: parsed.kind === 'name' ? [F.item, ...others.slice(0, 2)] : [F.item], authorityAnswered: true };
});
const dot = (x = '') => new RegExp(`/api/carrier-profile/dot/${HERO.dot}${x}(?:[?].*)?$`);
await mock(ctx, 'GET', dot('/inspections'), { report: F.report });
await mock(ctx, 'GET', dot('/related'), { related: F.related });
await mock(ctx, 'GET', dot(), { profile: F.profile, stored: false });

await s.go('/app/carrier-check');
const main = page.locator('main');
const input = page.getByRole('textbox', { name: 'Carrier to check' });
const checkBtn = page.getByRole('button', { name: 'Check carrier' });
const tab = (n) => page.getByRole('tab', { name: n, exact: true }).or(page.getByRole('button', { name: n, exact: true })).first();
await input.fill('mesquite');
const emptyCard = s.card(page.getByText('Check a carrier', { exact: true }));
const eb = await s.box(emptyCard); const mb = await s.box(main);
await s.snap('01-carrier-check-page', { clip: { x: mb.x, y: mb.y, w: mb.w, h: eb.y + eb.h + 24 - mb.y }, pad: 0, marks: [
  [1, tab('Search')],
  [2, tab('Bulk check')],
  [3, input],
  [4, checkBtn],
] });
await checkBtn.click();
const list = s.card(page.getByRole('heading', { name: /carriers matching that name/ }));
await list.waitFor();
await page.waitForTimeout(400);
const li = list.getByRole('listitem');
const lb = await s.box(list);
await s.snap('02-search-results', { clip: { x: mb.x, y: mb.y + 140, w: mb.w, h: lb.y + lb.h + 24 - (mb.y + 140) }, pad: 0, marks: [
  [1, li.nth(0)],
  [2, li.nth(0).getByText('Active', { exact: true })],
  [3, li.nth(2).getByText('Authority inactive', { exact: true })],
] });

await tall(page, 5200);
await li.nth(0).getByRole('button').click();
await page.getByText('No red flags', { exact: true }).waitFor();
await page.waitForTimeout(700);
const nav = page.getByRole('navigation', { name: 'Profile sections' });
const header = s.card(page.getByRole('heading', { name: HERO.name, level: 2 }));
const vet = page.getByTestId('vetting');
const hb = await s.box(header); const nb = await s.box(nav); const vb = await s.box(vet);
const back = page.getByRole('button', { name: /All \d+ results/ });
const bb = await s.box(back);
await s.snap('03-profile-header', { clip: { x: mb.x, y: bb.y - 16, w: mb.w, h: vb.y - 4 - (bb.y - 16) }, pad: 0, marks: [
  [1, back],
  [2, nav.locator('ul')],
  [3, [page.getByRole('heading', { name: HERO.name, level: 2 }), page.getByTestId('mc-age')]],
  [4, page.getByTestId('mc-age').locator('xpath=following-sibling::div[1]')],
  [5, page.getByRole('button', { name: 'Save as lead' })],
  [6, [page.getByRole('button', { name: 'Refresh' }), page.getByText(/^Data as of/)]],
] });
const rows = page.getByRole('list', { name: 'Vetting checklist' }).getByRole('listitem');
const chips = page.getByRole('list', { name: 'FMCSA flags' });
const cb = await s.box(chips);
await s.snap('04-verdict-and-checklist', { clip: { x: hb.x, y: vb.y - 12, w: hb.w, h: (cb ? cb.y + cb.h : vb.y + vb.h) + 20 - (vb.y - 12) }, pad: 8, marks: [
  [1, vet.locator(':scope > div').first()],
  [2, rows.nth(0)],
  [3, rows.nth(1)],
  [4, rows.nth(2)],
  [5, rows.nth(3)],
  [6, rows.nth(4)],
  [7, chips],
] });
const sec = (re) => page.locator('section').filter({ has: page.getByRole('heading', { name: re, level: 3 }) }).first();
const span = async (name, secs, marks, extra = {}) => {
  const bs = []; for (const x of secs) bs.push(await s.box(x));
  const y0 = Math.min(...bs.map((b) => b.y)) - 16; const y1 = Math.max(...bs.map((b) => b.y + b.h)) + 16;
  await s.snap(name, { clip: { x: mb.x, y: y0, w: mb.w, h: y1 - y0 }, pad: 0, marks, ...extra });
};
const A = sec(/^Authority$/); const I = sec(/^Insurance$/);
await span('05-authority-and-insurance', [A, I], [
  [1, A.locator('dl').first()],
  [2, A.getByRole('heading', { name: 'History' }).locator('xpath=..')],
  [3, I.locator('dl').first()],
  [4, I.getByRole('heading', { name: 'Policies on file' }).locator('xpath=..')],
  [5, I.getByRole('heading', { name: 'Cancellations and replacements' }).locator('xpath=..')],
]);
const SF = sec(/^Safety rating$/); const IN = sec(/^Inspections and crashes/);
await span('06-safety-and-inspections', [SF, IN], [
  [1, SF.locator('dl').first()],
  [2, IN.locator('dl').first()],
  [3, IN.locator('table').first()],
  [4, IN.getByRole('heading', { name: /^Violations by category/ }).locator('xpath=..')],
  [5, IN.getByRole('heading', { name: /^Inspection reports/ }).locator('xpath=..')],
]);
const CO = sec(/^Company and contact$/); const OP = sec(/^Operation and cargo$/); const FL = sec(/^Fleet and equipment$/); const DR = sec(/^Drivers and mileage$/); const CP = sec(/^Compliance$/);
await span('07-company-fleet-compliance', [CO, OP, FL, DR, CP], [[1, CO], [2, OP], [3, FL], [4, DR], [5, CP]]);
const RE = sec(/^Related carriers$/); const SO = sec(/^Sources$/);
await span('08-related-carriers', [RE], [
  [1, RE.getByRole('listitem').first().locator('span').first()],
  [2, RE.getByRole('listitem').first().getByText('Same phone')],
  [3, RE.getByRole('listitem').first().getByRole('button', { name: 'Check' })],
]);
await span('09-sources', [SO], [
  [1, SO.locator('ul').first()],
  [2, SO.getByRole('link', { name: 'SAFER snapshot' }).or(SO.getByRole('button', { name: 'SAFER snapshot' })).first()],
]);
await normal(page);
await s.close();
process.exit(process.exitCode || 0);
