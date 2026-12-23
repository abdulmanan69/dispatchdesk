// Screenshots for /help/how-to-install-dispatchdesk-on-your-phone.
//   node tools/help-shots/articles/how-to-install-dispatchdesk-on-your-phone.mjs <port> "<raw dir>"
// Read-only. Only what the app itself shows is pictured; the browser's own install dialog is not.
// The local demo browser never offers an install, so two things are emulated in the page (lib.mjs has no option for it):
//  - "Install app": the browser event that Chrome and Edge fire when a site can be installed (beforeinstallprompt);
//  - "Add to Home Screen": the browser is presented as an iPhone (user agent) on a phone-sized screen.
import { open } from '../lib.mjs';

const [port, out] = [Number(process.argv[2]), process.argv[3]];
const noLimit = { '/api/billing/me': (j) => { if (j?.usage) j.usage.discoveryToday = null; return j; } };
const hideDockCss = '[data-tour="dock"]{display:none!important}';

// 01 Install app in the account menu (computer, Chrome or Edge)
const s = await open({ port, out, viewport: { width: 1120, height: 860 }, fixtures: noLimit });
await s.go('/app');
await s.page.addStyleTag({ content: hideDockCss });
await s.page.evaluate(() => {
  const e = new Event('beforeinstallprompt');
  e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed' });
  window.dispatchEvent(e);
});
const btn = s.page.locator('[data-tour="user-menu"] > div > button').first();
await btn.click();
await s.page.waitForTimeout(400);
const menu = s.page.getByRole('menu');
const mb = await s.box(menu), bb = await s.box(btn);
await s.snap('01-install-app', { clip: { x: mb.x - 180, y: 0, w: mb.w + 196, h: mb.y + mb.h + 20 }, pad: 0, marks: [
  [1, btn],
  [2, menu.getByRole('menuitem', { name: 'Install app' })],
] });
await s.close();

// 02 + 03 iPhone: Add to Home Screen and the steps the app shows
const m = await open({ port, out, viewport: { width: 430, height: 800 }, fixtures: noLimit });
await m.ctx.addInitScript(() => {
  Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
  Object.defineProperty(navigator, 'platform', { get: () => 'iPhone' });
});
await m.go('/app');
await m.page.addStyleTag({ content: hideDockCss });
const mbtn = m.page.locator('[data-tour="user-menu"] > div > button').first();
await mbtn.click();
await m.page.waitForTimeout(400);
const mmenu = m.page.getByRole('menu');
const b2 = await m.box(mmenu);
await m.snap('02-add-to-home-screen', { clip: { x: 0, y: 0, w: 430, h: b2.y + b2.h + 20 }, pad: 0, marks: [
  [1, mbtn],
  [2, mmenu.getByRole('menuitem', { name: 'Add to Home Screen' })],
] });
await mmenu.getByRole('menuitem', { name: 'Add to Home Screen' }).click();
await m.page.waitForTimeout(500);
const dlg = m.page.getByRole('dialog').last();
await m.snap('03-iphone-steps', { clip: dlg, pad: 16, marks: [
  [1, dlg.locator('ol')],
  [2, dlg.getByText(/^Push notifications on iPhone/)],
  [3, dlg.getByRole('button', { name: 'Done' })],
] });
await m.close();
