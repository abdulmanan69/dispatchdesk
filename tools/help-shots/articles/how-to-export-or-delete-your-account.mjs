// Help article "How to export your data or delete your account".
//   node tools/help-shots/articles/how-to-export-or-delete-your-account.mjs <port> <raw dir>
// Nothing is exported or deleted: the delete window is shown with empty boxes and closed again.
import { open } from '../lib.mjs';
import { card } from './account-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, viewport: { width: 1400, height: 900 } });
const { page } = s;
await s.go('/app/settings?tab=data');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
await s.snap('01-open-data-and-account', { clip: { x: 0, y: 0, w: 1400, h: 330 }, pad: 0, marks: [
  [null, page.getByRole('tab', { name: 'Data & account', exact: true })],
] });
const ex = card(page, 'Export your data');
await s.snap('02-export', { clip: ex, pad: 18, marks: [
  [1, ex.locator('p').first()],
  [2, ex.getByRole('button', { name: 'Download export' })],
] });
const del = card(page, 'Delete account');
await s.snap('03-delete-account', { clip: del, pad: 18, marks: [
  [1, del.locator('p').first()],
  [2, del.getByRole('button', { name: 'Delete my account' })],
] });
await del.getByRole('button', { name: 'Delete my account' }).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor();
await page.waitForTimeout(400);
const f = (label) => dlg.locator('label').filter({ hasText: label }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await s.snap('04-confirm-delete', { clip: dlg, pad: 18, marks: [
  [1, dlg.getByText(/^All data for/)],
  [2, f('Password')],
  [3, f('Type "DELETE" to confirm')],
  [4, dlg.getByRole('button', { name: 'Delete account' })],
  [5, dlg.getByRole('button', { name: 'Cancel' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await s.close();
