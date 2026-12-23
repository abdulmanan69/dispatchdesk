// Help Center: How to check many carriers at once. Every FMCSA answer is a fictional fixture (_leadsA-fmcsa.mjs).
//   LEADSA_DB=<demo copy> node how-to-bulk-check-carriers.mjs <port> <out>
import { open } from '../lib.mjs';
import { mock, guard, tall } from './_leadsA.mjs';
import { HERO, buildFixtures, otherRows, parseCheckQuery } from './_leadsA-fmcsa.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
const F = buildFixtures({ now: new Date(), crmId: null });
const all = [F.item, ...otherRows()];
await guard(ctx);
await mock(ctx, 'POST', /\/api\/carrier-profile\/bulk$/, (req) => {
  const { numbers } = JSON.parse(req.postData() || '{}');
  const results = numbers.map((raw) => {
    const p = parseCheckQuery(raw);
    if (!p || !['dot', 'mc', 'number'].includes(p.kind)) return { input: raw, error: 'Not a USDOT or MC number' };
    const hit = (p.kind !== 'mc' && all.find((x) => x.dotNumber === p.value)) || (p.kind !== 'dot' && all.find((x) => x.mcNumber === p.value));
    return hit ? { input: raw, carrier: hit } : { input: raw, error: 'No FMCSA record' };
  });
  return { results, authorityAnswered: true };
});
const dot = (x = '') => new RegExp(`/api/carrier-profile/dot/${HERO.dot}${x}(?:[?].*)?$`);
await mock(ctx, 'GET', dot('/inspections'), { report: F.report });
await mock(ctx, 'GET', dot('/related'), { related: F.related });
await mock(ctx, 'GET', dot(), { profile: F.profile, stored: false });
await mock(ctx, 'GET', /\/api\/carrier-profile\/search\?/, (req) => ({ query: parseCheckQuery(new URL(req.url()).searchParams.get('q')), items: [F.item], authorityAnswered: true }));

await tall(page, 1100);
await s.go('/app/carrier-check');
const main = page.locator('main');
const tab = (n) => page.getByRole('tab', { name: n, exact: true }).or(page.getByRole('button', { name: n, exact: true })).first();
await tab('Bulk check').click();
const box = page.getByRole('textbox', { name: 'USDOT or MC numbers' });
await box.fill(`${HERO.dot}\nMC ${all[1].mcNumber}\n${all[2].dotNumber}\nMC-${all[3].mcNumber}\n5899990\nABC Trucking`);
const formCard = s.card(page.getByRole('heading', { name: 'Check many carriers at once' }));
const mb = await s.box(main); const fb = await s.box(formCard);
await s.snap('01-paste-numbers', { clip: { x: mb.x, y: mb.y, w: mb.w, h: fb.y + fb.h + 24 - mb.y }, pad: 0, marks: [
  [1, tab('Bulk check')],
  [2, box],
  [3, page.getByRole('button', { name: /^Check 6 carriers/ })],
  [4, page.getByText(/^Up to 25 at a time/)],
] });
await page.getByRole('button', { name: /^Check 6 carriers/ }).click();
const res = s.card(page.getByRole('heading', { name: 'Results' }));
await res.waitFor();
await page.waitForTimeout(500);
const tr = res.locator('tbody tr');
// The table is wider than the normal viewport (its Check column scrolls out), so widen for this shot.
await page.setViewportSize({ width: 1400, height: 1100 });
await page.waitForTimeout(400);
await s.snap('02-results', { clip: res, marks: [
  [1, tr.nth(0).locator('td').nth(2)],
  [2, tr.nth(0).locator('td').nth(3)],
  [3, tr.nth(0).locator('td').nth(4)],
  [4, [tr.nth(0).locator('td').nth(5), tr.nth(0).locator('td').nth(6)]],
  [5, tr.nth(4).locator('td').nth(1)],
  [6, tr.nth(0).getByRole('button', { name: 'Check' })],
] });
await page.setViewportSize({ width: 1120, height: 1100 });
await tr.nth(0).getByRole('button', { name: 'Check' }).click();
await page.getByText('No red flags', { exact: true }).waitFor();
await page.waitForTimeout(600);
const vet = page.getByTestId('vetting'); const vb = await s.box(vet);
await s.snap('03-open-one-carrier', { clip: { x: mb.x, y: mb.y, w: mb.w, h: vb.y + vb.h + 24 - mb.y }, pad: 0, marks: [
  [1, page.getByRole('heading', { name: HERO.name, level: 2 })],
  [2, vet.locator(':scope > div').first()],
  [3, tab('Bulk check')],
] });
await s.close();
process.exit(process.exitCode || 0);
