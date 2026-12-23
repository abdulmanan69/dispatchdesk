// How to use Automations. Nothing is saved: every window is closed with Cancel and changes are blocked.
import { start } from './_outreach-lib.mjs';
const s = await start();
const { page, content, fit, blur, tall, dialog } = s;
await page.route(/\/api\/automations/, (route) => (route.request().method() === 'GET' ? route.fallback() : route.abort()));

await s.go('/app/automations');
const rows = page.locator('tbody tr');
await rows.first().waitFor();
await fit();
const r0 = rows.first();
await s.snap('01-automations-page', { clip: content, marks: [
  [1, page.getByRole('button', { name: 'New automation' })],
  [2, r0.getByRole('switch')],
  [3, r0.locator('td').nth(2)],
  [4, [r0.locator('td').nth(3), r0.locator('td').nth(4)]],
  [5, [r0.getByRole('button', { name: 'Edit' }), r0.getByRole('button', { name: 'Delete' })]],
] });

await tall(900);
await page.getByRole('button', { name: 'New automation' }).click();
const d = dialog();
const field = (label) => d.getByText(label, { exact: true }).locator('xpath=ancestor::div[.//*[@role="combobox"] or .//input][1]');
const combo = (label) => field(label).getByRole('combobox');
const name = d.getByPlaceholder('e.g. Opportunity follow-up');
await name.fill('Send agreement reminder');
await d.getByPlaceholder('Optional').fill('Send the dispatch agreement');
await blur(); await page.waitForTimeout(300);
const sentence = d.locator('p.rounded-md').last();
await s.snap('02-new-automation', { clip: d, pad: 14, marks: [
  [1, name],
  [2, combo('When')],
  [3, combo('Stage')],
  [4, combo('Then')],
  [5, d.getByPlaceholder('Optional')],
  [6, d.locator('input[type=number]')],
  [7, d.getByRole('switch')],
  [8, sentence],
  [9, d.getByRole('button').last()],
] });

// a clip that holds the window and the open list
async function withList(nameOfShot, c, marks) {
  await c.click();
  const list = page.getByRole('listbox').last();
  await list.waitFor(); await page.waitForTimeout(300);
  const a = await s.box(d); const b = await s.box(list);
  const x = Math.min(a.x, b.x) - 14, y = Math.min(a.y, b.y) - 14;
  const clip = { x, y, w: Math.max(a.x + a.w, b.x + b.w) + 14 - x, h: Math.max(a.y + a.h, b.y + b.h) + 14 - y };
  await s.snap(nameOfShot, { clip, marks: [[1, c], [2, list], ...(marks || [])] });
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
}
await withList('03-when-choices', combo('When'));
await withList('04-stage-choices', combo('Stage'));

await s.pick(combo('When'), 'A call is logged with outcome');
await withList('05-outcome-choices', combo('Outcome'));
await withList('06-then-choices', combo('Then'));

await s.pick(combo('Then'), 'Enroll in sequence');
await s.pick(combo('Sequence'), 'New authority outreach');
await name.fill('Interested call to outreach');
await blur(); await page.waitForTimeout(300);
await s.snap('07-enroll-in-sequence', { clip: d, pad: 14, marks: [
  [1, combo('Then')],
  [2, combo('Sequence')],
  [3, sentence],
] });

await s.pick(combo('Then'), 'Move to stage');
await s.pick(combo('Target stage'), 'Opportunities');
await blur(); await page.waitForTimeout(300);
await s.snap('08-move-to-stage', { clip: d, pad: 14, marks: [[1, combo('Then')], [2, combo('Target stage')], [3, sentence]] });

await s.pick(combo('Then'), 'Add tag');
await field('Tag').locator('input').fill('hot lead');
await blur(); await page.waitForTimeout(300);
await s.snap('09-add-tag', { clip: d, pad: 14, marks: [[1, combo('Then')], [2, field('Tag').locator('input')], [3, sentence]] });

await s.pick(combo('Then'), 'Notify me');
await field('Notification text').locator('input').fill('Interested carrier: call back today');
await blur(); await page.waitForTimeout(300);
await s.snap('10-notify-me', { clip: d, pad: 14, marks: [[1, combo('Then')], [2, field('Notification text').locator('input')], [3, sentence]] });
await d.getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(300);

await fit();
await rows.first().getByRole('button', { name: 'Delete' }).click();
const q = dialog(); await q.waitFor(); await page.waitForTimeout(300);
await s.snap('11-delete-automation', { clip: q, pad: 30, marks: [[1, q.locator('p').first()], [2, q.getByRole('button').last()]] });
await q.getByRole('button', { name: 'Cancel' }).click();
await s.close();
