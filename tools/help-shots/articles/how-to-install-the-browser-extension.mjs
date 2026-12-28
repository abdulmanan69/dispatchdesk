// Help article "How to install and connect the browser extension".
//   node tools/help-shots/articles/how-to-install-the-browser-extension.mjs <port> <raw dir> <path to your demo database copy>
// Only the app side is pictured: the extension is not installed in the capture browser. The two tokens made here
// exist only in the local demo copy and are deleted again at the end, so the token in the picture never works anywhere.
import { open } from '../lib.mjs';
import { data, rect, card } from './account-util.mjs';
const [port, out, db] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
const MAYA = 'maya@northline-dispatch.test';
await data(db, 'tokens', MAYA);
const s = await open({ port, out, viewport: { width: 1400, height: 760 } });
const { page } = s;
const nav = page.getByRole('navigation').getByRole('link', { name: 'Browser extension', exact: true });
await s.go('/app/extension');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
await nav.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
// The cards at the right ("What it does", "Privacy") stay out: their text names outcome keys 1 to 8, the extension has ten.
const c0 = await s.box(card(page, 'Set up in three steps'));
await s.snap('01-open-the-page', { clip: { x: 0, y: 0, w: c0.x + c0.w + 20, h: 760 }, pad: 0, marks: [
  [1, nav],
  [2, card(page, 'Set up in three steps')],
] });
await page.setViewportSize({ width: 1400, height: 1500 });
await page.waitForTimeout(300);
const step = (title) => page.locator('li').filter({ has: page.getByRole('heading', { name: title, level: 3 }) }).first();
const s1 = step('Download the extension'), s2 = step('Install it in Chrome or Edge'), s3 = step('It connects by itself');
await s.snap('02-download', { clip: s1, pad: 20, marks: [
  [null, s1.getByRole('button', { name: /^Download/ })],
] });
await s.snap('03-install', { clip: s2, pad: 20, marks: [
  [null, s2.locator('ol')],
] });
// The token form sits behind "Connect with a token instead".
await s3.locator('summary').click();
await page.waitForTimeout(300);
const mk = async (name, exp) => {
  await s3.getByLabel('Token name').fill(name);
  await s.pick(s3.getByLabel('Expires'), exp);
};
// an older token first, so the list has one to revoke
await mk('Old office laptop', 'In 30 days');
await s3.getByRole('button', { name: 'Create token' }).click();
await s3.getByRole('button', { name: 'Create another token' }).click();
await mk('Chrome extension', 'In 90 days');
await page.waitForTimeout(300);
await s.snap('04-create-token', { clip: s3, pad: 20, marks: [
  [1, s3.getByLabel('Token name')],
  [2, s3.getByLabel('Expires')],
  [3, s3.getByRole('button', { name: 'Create token' })],
] });
await s3.getByRole('button', { name: 'Create token' }).click();
await s3.getByLabel('New token').waitFor();
await page.waitForTimeout(400);
await s.snap('05-copy-token', { clip: s3, pad: 20, marks: [
  [1, s3.getByLabel('New token')],
  [2, s3.getByRole('button', { name: 'Copy' })],
] });
const tk = card(page, 'Your tokens');
const row = (name) => tk.locator('tbody tr').filter({ hasText: name });
await s.snap('06-your-tokens', { clip: tk, pad: 18, marks: [
  [1, tk.getByRole('columnheader', { name: 'Status' })],
  [2, [tk.getByRole('columnheader', { name: 'Last used' }), tk.getByRole('columnheader', { name: 'Expires' })]],
  [3, row('Old office laptop').getByRole('button', { name: 'Revoke' })],
] });
await row('Old office laptop').getByRole('button', { name: 'Revoke' }).click();
const dlg = page.getByRole('dialog').or(page.getByRole('alertdialog'));
await dlg.first().waitFor();
await page.waitForTimeout(400);
await s.snap('07-revoke', { clip: dlg.first(), pad: 18, marks: [
  [null, dlg.first().getByRole('button', { name: 'Revoke' })],
] });
await dlg.first().getByRole('button', { name: 'Revoke' }).click();
await page.waitForTimeout(900);
await s.snap('08-revoked', { clip: tk, pad: 18, marks: [
  [null, row('Old office laptop').getByText('Revoked')],
] });
await s.close();
await data(db, 'tokens', MAYA);
