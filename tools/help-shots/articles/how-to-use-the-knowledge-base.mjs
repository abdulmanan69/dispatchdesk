// How to use the knowledge base. Nothing is uploaded, reprocessed or deleted: a fictional text file is only chosen
// in the file field (argv[4]) and the delete question is cancelled. Uses the demo user who already has documents.
import { start } from './_outreach-lib.mjs';
const s = await start({ email: 'maya.16@northline-dispatch.test' });
const { page, content, fit, dialog } = s;
await page.route(/\/api\/ai\/knowledge/, (route) => (route.request().method() === 'GET' ? route.fallback() : route.abort()));

await s.go('/app/ai');
await page.getByRole('link', { name: /Knowledge base \(/ }).waitFor();
await fit();
const cb = await s.box(content);
await s.snap('01-open-knowledge-base', { clip: { x: cb.x, y: cb.y, w: cb.w, h: 260 }, marks: [
  [1, page.getByRole('link', { name: /Knowledge base \(/ })],
] });

await s.go('/app/ai/knowledge');
const rows = page.locator('tbody tr');
await rows.first().waitFor();
await fit();
const add = page.getByRole('heading', { name: 'Add a document' }).locator('xpath=ancestor::section[1]');
await s.snap('02-knowledge-base-page', { clip: content, marks: [
  [1, add],
  [2, page.locator('table')],
] });

await page.locator('input[type=file]').setInputFiles(process.argv[4]);
await page.getByPlaceholder('Defaults to the file name').fill('Carrier onboarding steps');
await page.evaluate(() => document.activeElement?.blur());
const ab = await s.box(add);
await s.snap('03-add-a-document', { clip: { x: cb.x, y: ab.y - 20, w: cb.w, h: ab.h + 40 }, marks: [
  [1, page.locator('input[type=file]')],
  [2, page.getByPlaceholder('Defaults to the file name')],
  [3, page.getByRole('button', { name: 'Upload & index' })],
] });

const r0 = rows.first();
await s.snap('04-document-list', { clip: page.locator('table'), pad: 24, marks: [
  [1, r0.locator('td').nth(0)],
  [2, r0.locator('td').nth(1)],
  [3, r0.locator('td').nth(2)],
  [4, r0.locator('td').nth(3)],
  [5, r0.getByRole('button', { name: 'Reprocess' })],
  [6, r0.getByRole('button', { name: 'Delete' })],
] });

await r0.getByRole('button', { name: 'Delete' }).click();
const q = dialog(); await q.waitFor(); await page.waitForTimeout(300);
await s.snap('05-delete-document', { clip: q, pad: 30, marks: [[1, q.locator('p').first()], [2, q.getByRole('button').last()]] });
await q.getByRole('button', { name: 'Cancel' }).click();
await s.close();
