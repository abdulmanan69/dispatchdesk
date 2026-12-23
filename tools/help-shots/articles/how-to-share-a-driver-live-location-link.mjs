// Help article "How to send a driver a live location link": screenshots from the batch demo copy b07 (fictional data).
//   node tools/help-shots/articles/how-to-share-a-driver-live-location-link.mjs <port> <raw dir>
// The driver page is opened in a second, phone-shaped window with the link the app made (its production origin swapped
// for the local server). The PIN in the pictures is the one this throwaway local link got; it opens nothing else.
import { openFleet, seed, phone, ROADS } from './_dispatchB-common.mjs';
import { pointAt } from './_dispatchB-roads.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out, viewport: { width: 1360, height: 1100 } });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const p = s.panel;
const TRUCK = 'MAGNOLIA LINE FREIGHT INC';

await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
await s.row(TRUCK).click(); await s.settle(2500);

// 1. The button on the truck.
const pb = await p.boundingBox(); const tabs = await p.getByRole('tablist').boundingBox();
await s.snap('01-share-live-location', { clip: { x: pb.x, y: pb.y, w: pb.width, h: tabs.y + tabs.height + 8 - pb.y }, pad: 14, marks: [
  [1, p.getByText(/Position set by dispatch/)],
  [2, btn('Share live location', p)],
] });

// 2. The link form.
await btn('Share live location', p).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor();
await dlg.getByLabel('Driver name').fill('Andre Wallace');
await dlg.getByLabel('Driver phone').fill('(731) 555-0116');
await page.waitForTimeout(500);
console.log('FORM', (await dlg.innerText()).replace(/\n+/g, ' / ').slice(0, 900));
await s.snap('02-link-settings', { clip: dlg, pad: 20, marks: [
  [1, [dlg.getByLabel('Driver name'), dlg.getByLabel('Driver phone')]],
  [2, [dlg.getByLabel('Link lasts'), dlg.getByText('Counted from when the driver opens it')]],
  [3, [dlg.getByLabel('Must be opened within'), dlg.getByText('Unopened links expire')]],
  [4, dlg.getByLabel('Show the driver this trip')],
  [5, [dlg.getByText('Require a PIN'), dlg.getByText(/You read a 6-digit PIN/)]],
  [6, btn('Create link', dlg)],
] });

// 3. The link and the PIN.
const made = page.waitForResponse((r) => r.request().method() === 'POST' && /\/api\/fleet\/.*share/.test(r.url()));
await btn('Create link', dlg).click();
const created = await (await made).json();
await btn('Send with Google Voice', dlg).waitFor({ timeout: 15000 });
await page.waitForTimeout(600);
const link = created.link; const pin = String(created.pin || '');
if (!link || !/^\d{6}$/.test(pin)) throw new Error('no link or PIN in the answer: ' + Object.keys(created).join(','));
console.log('CREATED', (await dlg.innerText()).replace(/\d{3}\s?\d{3}(?!\d)/g, '######').replace(/\n+/g, ' / ').slice(0, 1200));
await s.snap('03-link-and-pin', { clip: dlg, pad: 20, marks: [
  [1, dlg.getByText(/^PIN for/).locator('xpath=ancestor::div[2]')],
  [2, [dlg.getByText(/\/track\//).first(), btn('Copy', dlg).last()]],
  [3, [btn('Send with Google Voice', dlg), btn('Copy message', dlg)]],
  [4, dlg.getByText(/^Must be opened by/)],
  [5, btn('Done', dlg)],
] });
await btn('Done', dlg).click(); await page.waitForTimeout(400);

// 4 to 7. What the driver sees, on a phone east of Birmingham on the trip's road.
const here = pointAt(ROADS.jacksonAtlanta.points, 0.64);
const ph = await phone(s, { port, out, at: here });
const local = `http://localhost:${port}` + new URL(link).pathname;
await ph.page.goto(local, { waitUntil: 'networkidle' }); await ph.page.waitForTimeout(1200);
await ph.page.locator('#pin').fill(pin); await ph.page.waitForTimeout(300);
await ph.snap('04-driver-enters-pin', { marks: [
  [1, ph.page.locator('#pin')],
  [2, ph.page.getByRole('button', { name: 'Continue' })],
  [3, ph.page.getByText('After you continue, this link works only on this phone.')],
] });
await ph.page.getByRole('button', { name: 'Continue' }).click(); await ph.page.waitForTimeout(1800);
console.log('DRIVER1', (await ph.page.locator('body').innerText()).replace(/\n+/g, ' / ').slice(0, 1500));
const d = ph.page;
const tripSection = d.getByRole('heading', { name: 'Your trip' });
await ph.snap('05-driver-start-sharing', { to: d.getByRole('link', { name: 'Apple Maps' }).nth(1), marks: [
  [1, [d.getByText(/^Hi /), d.getByRole('heading', { level: 1 })]],
  [2, d.getByText(/will see your location while this page is open/)],
  [3, d.getByRole('button', { name: /Start sharing my location/ })],
  [4, [tripSection, d.getByText(/^Ref NL-4108/)]],
  [5, [d.getByRole('link', { name: 'Google Maps' }).first(), d.getByRole('link', { name: 'Apple Maps' }).first()]],
] });
await d.getByRole('button', { name: /Start sharing my location/ }).click(); await d.waitForTimeout(3500);
await ph.snap('06-driver-sharing', { to: d.getByRole('button', { name: 'Stop sharing' }), marks: [
  [1, [d.getByText('Sharing your location'), d.getByText(/^Last sent/)]],
  [2, d.getByText('Shared only from this phone')],
  [3, d.getByText(/^Keep this page open/)],
  [4, d.getByRole('button', { name: 'Stop sharing' })],
] });
await ph.snap('07-driver-check-in', { from: d.getByRole('heading', { name: 'Check in' }), to: d.getByRole('button', { name: 'Report an issue' }), marks: [
  [1, [d.getByRole('button', { name: 'Arrived at pickup' }), d.getByRole('button', { name: 'Delivered', exact: true })]],
  [2, d.getByRole('button', { name: 'Get signature' })],
  [3, [d.getByRole('heading', { name: 'Send photos' }), d.getByText('From phone')]],
  [4, d.getByText('Hours left', { exact: true }).locator('xpath=ancestor::section[1]')],
  [5, d.getByRole('button', { name: 'Report an issue' })],
] });

// 8 and 9. Back at the dispatcher: the truck is live, and the link is in the list.
await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
await s.row(TRUCK).click(); await s.settle(2500);
await btn('Fit all', s.toolbar).click(); await s.settle(2500);
const mp = await s.mapBox.boundingBox(); const t2 = await p.getByRole('tablist').boundingBox();
await s.snap('08-truck-is-live', { clip: { x: mp.x, y: mp.y, w: mp.width, h: t2.y + t2.height + 24 - mp.y }, pad: 0, marks: [
  [1, [p.getByText('Live GPS').first(), p.getByText(/^Phone GPS/)]],
  [2, s.pin('MAGNOLIA LINE'), { pad: 16 }],
  [3, s.toolbar.getByText(/\d+ live/)],
] });
await btn('Live link', p).click(); await dlg.waitFor(); await page.waitForTimeout(900);
const db = await dlg.boundingBox(); const top = await dlg.getByText('Creating a new link stops the current one.').boundingBox(); const foot = await btn('Create link', dlg).boundingBox();
await s.snap('09-links-for-this-truck', { clip: { x: db.x, y: top.y - 12, w: db.width, h: foot.y - 20 - (top.y - 12) }, pad: 10, marks: [
  [1, dlg.getByText('Creating a new link stops the current one.')],
  [2, [dlg.getByText('Sharing', { exact: true }), dlg.getByText('High confidence').last()]],
  [3, [dlg.getByText(/^Last fix/), dlg.getByText('PIN checked').last()]],
  [4, btn('Reset device', dlg)],
  [5, btn('Stop', dlg)],
] });
await ph.ctx.close();
await s.close();
