// Help Center: How to import carriers from CSV. Uses the real local import with a small fictional CSV file
// (argument 4), on the demo copy only. No outside service is involved in an import.
//   node how-to-import-carriers-from-csv.mjs <port> <out> <csv file>
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
const CSV = process.argv[4] || 'D:/dispatch/tools/help-shots/articles/assets/new-carrier-leads.csv';   // fictional carriers

// Start clean: remove carriers left by an earlier run of this script (demo copy only, through the app's own API).
const removed = await page.evaluate(async () => {
  const csrf = () => (document.cookie.match(/(?:^|;\s*)dd_csrf=([^;]+)/) || [])[1];
  if (!csrf()) await fetch('/api/auth/csrf', { credentials: 'same-origin' });
  let n = 0;
  for (const q of ['58711', 'USDOT 5871']) {
    const j = await (await fetch('/api/carriers?search=' + encodeURIComponent(q) + '&limit=50', { credentials: 'same-origin' })).json();
    for (const c of (j.items || j.carriers || j.data || [])) {
      if (!/^58711\d\d$/.test(String(c.dotNumber || ''))) continue;
      const r = await fetch('/api/carriers/' + c.id, { method: 'DELETE', credentials: 'same-origin', headers: { 'X-CSRF-Token': decodeURIComponent(csrf() || '') } });
      if (r.ok) n++;
    }
  }
  return n;
});
console.log('removed', removed, 'carriers from an earlier run');

await page.setViewportSize({ width: 1120, height: 1400 });
await s.go('/app/import');
const main = page.locator('main');
const upload = s.card(page.getByRole('heading', { name: 'Upload' }));
const cols = s.card(page.getByRole('heading', { name: 'Recognised columns' }));
await upload.waitFor();
await page.waitForTimeout(500);
const drop = upload.getByText('Choose a .csv file or drop it here').locator('xpath=ancestor::label[1]');
const mb = await s.box(main); const cb = await s.box(cols); const ub = await s.box(upload);
const bottom = Math.max(cb.y + cb.h, ub.y + ub.h) + 24;
await s.snap('01-import-page', { clip: { x: mb.x, y: mb.y, w: mb.w, h: bottom - mb.y }, pad: 0, marks: [
  [1, page.getByRole('button', { name: 'Download template' })],
  [2, upload],
  [3, cols],
] });
await s.snap('02-recognised-columns', { clip: cols, pad: 24, marks: [
  [1, cols.locator('dl > div').nth(0)],
  [2, [cols.locator('dl > div').nth(1), cols.locator('dl > div').nth(2)]],
  [3, [cols.locator('dl > div').nth(3), cols.locator('dl > div').nth(4)]],
  [4, [cols.locator('dl > div').nth(5), cols.locator('dl > div').nth(6), cols.locator('dl > div').nth(7)]],
  [5, cols.locator('dl > div').nth(8)],
] });

await upload.locator('input[type=file]').setInputFiles(CSV);
const preview = upload.getByText('data rows detected').locator('xpath=ancestor::div[1]');
await preview.waitFor();
await page.waitForTimeout(400);
const fileLabel = upload.getByText('new-carrier-leads.csv').locator('xpath=ancestor::label[1]');
await s.snap('03-choose-file', { clip: upload, pad: 24, marks: [
  [1, fileLabel],
  [2, preview],
] });
const modeSel = upload.getByLabel('When a carrier already exists');
const stageSel = upload.getByLabel('Put new carriers in');
const importBtn = upload.getByRole('button', { name: 'Import' });
const pb = await s.box(preview); const ub2 = await s.box(upload);
await s.snap('04-options', { clip: { x: ub2.x, y: pb.y + pb.h, w: ub2.w, h: ub2.y + ub2.h - pb.y - pb.h }, pad: 24, marks: [
  [1, modeSel],
  [2, stageSel],
  [3, importBtn],
] });
await modeSel.click(); await page.waitForTimeout(300);
const list1 = page.getByRole('listbox').first();
const l1 = await s.box(list1); const m1 = await s.box(modeSel);
await s.snap('05-duplicate-choice', { clip: { x: ub2.x, y: m1.y - 40, w: ub2.w, h: l1.y + l1.h - m1.y + 60 }, pad: 0, marks: [
  [1, page.getByRole('option', { name: 'Skip it' })],
  [2, page.getByRole('option', { name: 'Update it from the file' })],
] });
await page.getByRole('option', { name: 'Skip it' }).click(); await page.waitForTimeout(300);
await stageSel.click(); await page.waitForTimeout(300);
const list2 = page.getByRole('listbox').first();
const l2 = await s.box(list2); const m2 = await s.box(stageSel);
await s.snap('06-stage-choice', { clip: { x: ub2.x, y: m2.y - 40, w: ub2.w, h: l2.y + l2.h - m2.y + 60 }, pad: 0, marks: [
  [1, list2],
] });
await page.getByRole('option', { name: 'All Leads' }).click(); await page.waitForTimeout(300);

await importBtn.click();
const result = s.card(page.getByRole('heading', { name: 'Import results' }));
await result.waitFor();
await page.waitForTimeout(4500);   // let the toast leave
const stat = (label) => result.getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"border")][1]');
await s.snap('07-results', { clip: result, pad: 24, marks: [
  [1, stat('Created')],
  [2, stat('Updated')],
  [3, stat('Skipped (duplicates)')],
  [4, stat('Errors')],
  [5, result.getByText(/^Mapped:/)],
  [6, result.locator('table')],
  [7, [result.getByRole('link', { name: 'View carrier list' }).or(result.getByRole('button', { name: 'View carrier list' })).first(), result.getByRole('link', { name: 'Open Prospecting' }).or(result.getByRole('button', { name: 'Open Prospecting' })).first()]],
] });

// The new carriers in the Carrier list
await s.go('/app/carriers?search=5871');
await page.waitForTimeout(300);
const search = page.getByPlaceholder('Search name, MC, DOT or phone');
await search.fill('OK');
await search.fill('');
await page.waitForTimeout(300);
await s.go('/app/carriers');
await search.fill('58711');
await page.locator('tbody').getByText('WICHITA RIDGE TRANSPORT LLC').waitFor();
await page.waitForTimeout(700);
const table = page.locator('table').first();
const tb = await s.box(table); const sbx = await s.box(search);
await s.snap('08-carrier-list', { clip: { x: tb.x, y: sbx.y - 16, w: tb.w, h: tb.y + tb.h - sbx.y + 32 }, pad: 0, marks: [
  [1, search],
  [2, page.locator('tbody tr').first().locator('td').nth(1)],
] });
await s.close();
process.exit(process.exitCode || 0);
