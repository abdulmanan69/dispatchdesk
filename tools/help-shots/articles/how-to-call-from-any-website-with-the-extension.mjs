// Help article "How to call and add carriers from any website".
//   node tools/help-shots/articles/how-to-call-from-any-website-with-the-extension.mjs <port> <raw dir>
// Only the app side is pictured: the extension (popup, right-click menu, call panel) is not installed in the capture
// browser. Nothing is saved and no call is placed.
import { open } from '../lib.mjs';
import { card } from './account-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, viewport: { width: 1400, height: 1400 } });
const { page } = s;
const main = page.locator('main');
const hide = () => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' }).catch(() => {});

await s.go('/app/settings?tab=calling');
await hide();
const how = card(page, 'How calls are placed');
await s.snap('01-calling-provider', { clip: how, pad: 18, marks: [
  [1, how.locator('fieldset')],
  [2, how.locator('ol')],
] });

await s.go('/app/prospecting');
await hide();
await page.setViewportSize({ width: 1400, height: 900 });
await page.waitForTimeout(500);
const list = main.locator('ul.divide-y').first();
await s.snap('02-call-queue', { clip: main, pad: 0, marks: [
  [1, page.getByRole('tab', { name: "Today's calls" }).or(page.getByRole('button', { name: "Today's calls" }))],
  [2, list.locator('li').first()],
] });

await s.go('/app/call-scripts');
await hide();
await page.waitForTimeout(600);
await page.setViewportSize({ width: 1400, height: 520 });
await s.snap('03-call-scripts', { clip: main, pad: 0, marks: [
  [1, main.getByRole('button', { name: 'Add starter scripts' }).first()],
  [2, main.getByRole('button', { name: 'New script' })],
] });

await s.go('/app/carriers');
await hide();
await page.setViewportSize({ width: 1400, height: 760 });
await page.waitForTimeout(500);
await s.snap('04-carrier-list', { clip: main, pad: 0, marks: [
  [null, main.locator('tbody tr').first()],
] });
await s.close();
