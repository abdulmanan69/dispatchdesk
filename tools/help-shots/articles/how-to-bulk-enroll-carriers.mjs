// Help article: How to bulk-enroll carriers in a sequence. Demo data: _leadsB-seed.mjs.
// Nothing is enrolled: the enroll request is answered here with a fictional result, so the demo data stays the same.
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
await ctx.route(/\/api\/sequences\/[^/]+\/enroll$/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ enrolled: 4, skipped: 1, inaccessible: 0 }) }));
const combo = (name) => page.getByRole('combobox', { name, exact: true });
const bulk = page.getByRole('region', { name: 'Bulk actions' });
const NAMES = ['WIREGRASS CARRIERS LLC', 'TALL PINES HOTSHOT LLC', 'DELTA QUEEN TRUCKING', 'OZARK RIDGE TRANSPORT', 'COASTAL PLAIN FREIGHT LLC'];
const area = async (h) => { const c = await s.card(bulk).boundingBox(); const b = await bulk.boundingBox(); return { x: c.x, y: b.y - 8, w: c.width, h }; };

await s.go('/app/carriers?stage=lead');
await page.setViewportSize({ width: 1120, height: 1100 });
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
for (const n of NAMES) await s.row(n).getByRole('checkbox').check();
await s.pick(combo('Bulk action'), 'Enroll in sequence');
await s.top(bulk, 90);
await s.snap('01-select-and-enroll', { clip: await area(620), pad: 8, marks: [
  [1, NAMES.map((n) => s.row(n).getByRole('checkbox'))],
  [2, combo('Bulk action')],
  [3, bulk.getByRole('button', { name: 'Apply' })],
] });
await page.setViewportSize({ width: 1120, height: 860 });
await bulk.getByRole('button', { name: 'Apply' }).click();
const dlg = page.getByRole('dialog', { name: /Enroll 5 carriers in a sequence/ });
await dlg.waitFor();
await dlg.getByRole('combobox').click(); await page.waitForTimeout(300);
await page.getByRole('option', { name: /New authority outreach/ }).click(); await page.waitForTimeout(300);
await s.snap('02-choose-sequence', { clip: dlg, pad: 40, marks: [
  [1, dlg.getByRole('combobox')],
  [2, dlg.getByRole('button', { name: 'Enroll' })],
] });
await dlg.getByRole('button', { name: 'Enroll' }).click();
const toast = page.getByText(/Enrolled 4, 1 skipped/);
await toast.waitFor(); await page.waitForTimeout(400);
const tb = await toast.boundingBox();
await s.snap('03-enrolled', { clip: { x: 620, y: Math.max(0, tb.y - 60), w: 500, h: 180 }, pad: 0, marks: [
  [1, toast],
  [2, page.getByRole('link', { name: 'Start dialer' }).or(page.getByRole('button', { name: 'Start dialer' }))],
] });

// every carrier that matches the filters, across pages
await s.go('/app/carriers?stage=lead');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
await page.getByRole('checkbox', { name: 'Select all' }).check();
await bulk.getByRole('button', { name: /Select all \d+ matching carriers/ }).click();
await s.pick(combo('Bulk action'), 'Enroll in sequence');
await page.waitForTimeout(300);
await s.snap('04-all-matching', { clip: await area(360), pad: 8, marks: [
  [1, page.getByRole('checkbox', { name: 'Select all' })],
  [2, bulk.getByRole('status')],
  [3, [combo('Bulk action'), bulk.getByRole('button', { name: 'Apply' })]],
] });
await s.close();
