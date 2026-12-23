// Help article "How to share a load tracking link with a broker": screenshots from the batch demo copy b07 (fictional data).
//   node tools/help-shots/articles/how-to-share-a-load-tracking-link-with-a-broker.mjs <port> <raw dir>
// The broker page is opened in a second window with the link the app made (production origin swapped for the local server).
import { openFleet, seed, phone } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out, viewport: { width: 1360, height: 1750 } });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const p = s.panel;
const TRUCK = 'RED RIVER TRANSPORT LLC';

await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
await s.row(TRUCK).click(); await s.settle(3000);

// 1. The Tracking link button on the trip.
const pb = await p.boundingBox(); const tabs = await p.getByRole('tablist').boundingBox(); const paper = await p.getByText('Paperwork').boundingBox();
const hours = await p.getByText('Hours left', { exact: true }).boundingBox();
await s.snap('01-tracking-link-button', { clip: { x: pb.x, y: hours.y - 16, w: pb.width, h: paper.y + 70 - (hours.y - 16) }, pad: 14, marks: [
  [1, btn('Tracking link', p)],
] });
void tabs;

// 2. The form.
await btn('Tracking link', p).click();
const dlg = page.getByRole('dialog'); await dlg.waitFor(); await page.waitForTimeout(600);
console.log('FORM', (await dlg.innerText()).replace(/\n+/g, ' / ').slice(0, 700));
await s.snap('02-link-options', { clip: dlg, pad: 20, marks: [
  [1, dlg.getByLabel('Who it is for')],
  [2, dlg.getByLabel('Link works for')],
  [3, [dlg.getByText('Show the exact GPS position'), dlg.getByText(/^Off: the broker sees only/)]],
  [4, btn('Create link', dlg)],
] });

// 3. The link.
const made = page.waitForResponse((r) => r.request().method() === 'POST' && /tracking-link/.test(r.url()));
await btn('Create link', dlg).click();
const created = await (await made).json();
await btn('Copy message', dlg).waitFor({ timeout: 15000 }); await page.waitForTimeout(600);
if (!created.link) throw new Error('no link in the answer: ' + Object.keys(created).join(','));
console.log('CREATED', (await dlg.innerText()).replace(/\n+/g, ' / ').slice(0, 900));
await s.snap('03-send-the-link', { clip: dlg, pad: 20, marks: [
  [1, [dlg.locator('code'), btn('Copy', dlg)]],
  [2, btn('Email from my mailbox', dlg)],
  [3, [dlg.getByRole('link', { name: 'Text message' }), dlg.getByRole('link', { name: 'Open the page' }), btn('Copy message', dlg)]],
  [4, dlg.getByText(/^Works until/)],
  [5, dlg.getByText('Links for this load').locator('..')],
] });

// 4 and 5. What the broker sees.
const ph = await phone(s, { port, out, viewport: { width: 430, height: 900 } });
const b = ph.page;
await b.goto(`http://localhost:${port}` + new URL(created.link).pathname, { waitUntil: 'networkidle' }); await b.waitForTimeout(1500);
console.log('BROKER', (await b.locator('body').innerText()).replace(/\n+/g, ' / ').slice(0, 2500));
const card = (text) => b.getByText(text, { exact: true }).locator('xpath=ancestor::*[contains(@class,"rounded")][1]');
await ph.snap('04-broker-page-status', { to: b.getByText(/Not a guarantee\./), marks: [
  [1, [b.getByText('Load NL-4107'), b.getByText('In transit', { exact: true }), b.getByText(/^Last update/)]],
  [2, [b.getByText(/^About 90 mi from|^Near /).first(), b.getByText(/^From the driver's phone/)]],
  [3, [b.getByText(/% of the way/), b.getByText(/mi to go/)]],
  [4, [b.getByText('Estimated delivery'), b.getByText(/Not a guarantee\./)]],
] });
await ph.snap('05-broker-page-stops', { from: b.getByText('Pickup', { exact: true }), to: b.getByText(/^Refreshes every minute/), marks: [
  [1, card('Pickup')],
  [2, card('Delivery')],
  [3, b.getByText('POD after delivery')],
  [4, card('Updates')],
  [5, b.getByText(/^Refreshes every minute/)],
] });
await ph.ctx.close();

// 6. The link list after the broker opened the page.
await btn('Done', dlg).click(); await page.waitForTimeout(400);
await s.go('/app/fleet'); await s.settle(3000); await s.hideFloats();
await s.row(TRUCK).click(); await s.settle(2500);
await btn('Tracking link', p).click(); await dlg.waitFor(); await page.waitForTimeout(1200);
const list = dlg.getByText('Links for this load').locator('..');
await s.snap('06-links-for-this-load', { clip: list, pad: 16, marks: [
  [1, list.getByText('Active', { exact: true })],
  [2, list.getByText(/^Opened \d+ time/).or(list.getByText(/Opened \d+ time/))],
  [3, btn('Turn off', list)],
] });
await s.close();
