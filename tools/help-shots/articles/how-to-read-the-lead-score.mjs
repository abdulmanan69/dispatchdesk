// Help Center: How to read the lead score and tiers. The preview answer is a fictional fixture (see _leadsA.mjs).
import { open } from '../lib.mjs';
import { CARRIERS, mock, guard, tall, normal } from './_leadsA.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
await guard(ctx);
await mock(ctx, 'GET', /\/api\/market\/diesel/, { configured: false });
const order = ['CEDAR FORK TRUCKING LLC', 'IRON MESA LOGISTICS LLC', 'COPPER GATE HAULING LLC', 'STONE CREEK CARRIERS INC', 'TRI-RIVER CARRIERS LLC', 'BLUEBONNET FREIGHTWAYS'];
const items = order.map((n) => CARRIERS.find((c) => c.companyName === n));
await mock(ctx, 'POST', /\/api\/lead-generators\/preview$/, {
  items, scanned: 200, skipped: 9, belowScore: 0, inactiveAuthority: 14, sharedContact: 0, outOfService: 2, filtered: 0, teamClaimed: 0, suppressed: 0,
  addressMill: 0, linkedInactive: 0, unsafe: 0, exhausted: false, note: null, authorityError: null, source: 'FMCSA Company Census (public)', retrievedAt: new Date().toISOString(),
});
await tall(page, 2800);
await s.go('/app/lead-generator');
await page.getByRole('button', { name: 'Edit Southeast new MCs' }).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor();
await page.waitForTimeout(400);
await s.pick(dlg.getByRole('combobox', { name: 'Minimum lead score' }), 'Any score');
// The leave-out-shared-contacts filter is turned off here so the preview can show what a shared contact looks like.
const cq = dlg.getByRole('button', { name: /^Contact quality/ });
if ((await cq.getAttribute('aria-expanded')) !== 'true') await cq.click();
await dlg.getByLabel('Leave out shared contacts').uncheck();
await dlg.getByRole('button', { name: 'Preview matches' }).click();
await dlg.getByText(/^Preview ·/).waitFor();
await page.waitForTimeout(700);
const pv = dlg.getByText(/^Preview ·/).locator('xpath=ancestor::div[contains(@class,"border-t")][1]');
const rows = pv.locator('tbody tr');
const row = (n) => rows.filter({ hasText: n });
await s.snap('01-score-and-signals', { clip: pv.locator('table'), pad: 20, marks: [
  [1, row('CEDAR FORK').locator('td').first()],
  [2, row('COPPER GATE').locator('td').first()],
  [3, row('BLUEBONNET').locator('td').first()],
  [4, row('CEDAR FORK').getByRole('list')],
  [5, row('BLUEBONNET').getByText(/^Shared contact/)],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();

// Carrier list: the Lead score column
await normal(page);
await s.go('/app/carriers');
const table = page.locator('table').first();
const head = table.getByRole('columnheader', { name: /Lead score/ });
await head.getByRole('button').or(head).first().click();
await page.waitForTimeout(600);
await head.getByRole('button').or(head).first().click();
await page.waitForTimeout(800);
await s.snap('02-carrier-list', { clip: page.locator('main'), marks: [
  [1, head],
  [2, table.locator('tbody tr').first().getByText(/^A · \d+/)],
  [3, page.getByRole('combobox').filter({ hasText: 'Any lead tier' })],
] });

// Carrier page: tier, score and the strongest reasons
const id = await page.evaluate(async () => (await (await fetch('/api/carriers?limit=100')).json()).items.find((c) => c.companyName === 'CEDAR FORK TRUCKING LLC').id);
await s.go(`/app/carriers/${id}`);
const score = page.getByLabel('Lead score');
const hb = await s.box(page.getByRole('heading', { level: 1 }).first()); const sb = await s.box(score);
const mb = await s.box(page.locator('main'));
await s.snap('03-carrier-page', { clip: { x: mb.x, y: hb.y - 60, w: mb.w, h: sb.y + sb.h + 40 - (hb.y - 60) }, pad: 0, marks: [
  [1, score],
  [2, page.getByText('Hot', { exact: true }).first()],
] });
await s.close();
