// Help article: How to update many carriers at once. Demo data: _leadsB-seed.mjs.
// One real change is made (the tag "Call back" on three carriers, which the seed puts back); delete stops at the confirm.
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
const combo = (name) => page.getByRole('combobox', { name, exact: true });
const bulk = page.getByRole('region', { name: 'Bulk actions' });
const NAMES = ['WIREGRASS CARRIERS LLC', 'TALL PINES HOTSHOT LLC', 'DELTA QUEEN TRUCKING'];
const tick = async () => { await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' }); for (const n of NAMES) await s.row(n).getByRole('checkbox').check(); await page.waitForTimeout(300); };
const area = async (h) => { const c = await s.card(bulk).boundingBox(); const b = await bulk.boundingBox(); return { x: c.x, y: b.y - 8, w: c.width, h }; };

// start clean: an earlier run leaves the tag "Call back" on the three carriers, so take it off first (through the app)
await s.go('/app/carriers?stage=lead');
await tick();
await s.pick(combo('Bulk action'), 'Remove tag');
await s.pick(combo('Tag'), 'Call back');
await bulk.getByRole('button', { name: 'Apply' }).click();
await page.getByText(/Updated \d+ carriers?/).first().waitFor();

await s.go('/app/carriers?stage=lead');
await tick();
await s.top(bulk, 90);
await s.snap('01-select', { clip: await area(560), pad: 8, marks: [
  [1, NAMES.map((n) => s.row(n).getByRole('checkbox'))],
  [2, bulk.getByText('3 selected')],
  [3, combo('Bulk action')],
] });

// move to a stage
await s.pick(combo('Bulk action'), 'Move to stage');
await combo('Stage').last().click(); await page.waitForTimeout(300);
await s.snap('02-move-stage', { clip: await area(430), pad: 8, marks: [
  [1, combo('Bulk action')],
  [2, [combo('Stage').last(), page.getByRole('listbox')]],
  [3, bulk.getByRole('button', { name: 'Apply' })],
] });
await page.keyboard.press('Escape');

// add a tag (applied for real)
await s.pick(combo('Bulk action'), 'Add tag');
const tagBox = page.getByRole('combobox', { name: 'Tag name' });
await tagBox.fill('Call back');
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await s.snap('03-add-tag', { clip: await area(300), pad: 8, marks: [
  [1, combo('Bulk action')],
  [2, tagBox],
  [3, bulk.getByRole('button', { name: 'Apply' })],
] });
await bulk.getByRole('button', { name: 'Apply' }).click();
await page.getByText('Updated 3 carriers').waitFor();
await page.waitForTimeout(500);
await s.top(s.row(NAMES[0]), 300);
const card = await s.card(page.getByRole('textbox', { name: 'Search carriers', exact: true })).boundingBox();
const rb = await s.row(NAMES[0]).boundingBox();
await s.snap('04-updated', { clip: { x: card.x, y: rb.y - 20, w: 1120 - card.x, h: 860 - rb.y + 20 }, pad: 0, marks: [
  [1, page.getByText('Updated 3 carriers')],
  [2, s.row(NAMES[0]).getByText('Call back')],
] });

// do-not-call, do-not-email, assign
await s.go('/app/carriers?stage=lead');
await tick();
await s.top(bulk, 90);
await s.pick(combo('Bulk action'), 'Set do-not-call');
await s.snap('05-do-not-call', { clip: await area(300), pad: 8, marks: [
  [1, combo('Bulk action')],
  [2, combo('Value')],
  [3, bulk.getByRole('button', { name: 'Apply' })],
] });

// delete: stop at the confirm
await s.pick(combo('Bulk action'), 'Delete');
await bulk.getByRole('button', { name: 'Apply' }).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor(); await page.waitForTimeout(300);
await s.snap('06-delete-confirm', { clip: dlg, pad: 40, marks: [
  [1, dlg.getByText('Delete 3 carriers?')],
  [2, [dlg.getByRole('button', { name: 'Cancel' }), dlg.getByRole('button', { name: 'Delete', exact: true })]],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await s.close();
