// Help article "How to put several loads on one truck": screenshots from the batch demo copy b07 (fictional data).
//   node tools/help-shots/articles/how-to-consolidate-loads-on-one-truck.mjs <port> <raw dir>
// Saving a consolidated trip makes the server ask the routing service for the road route, so the window is shown
// filled in but is not saved here: the saved trip in the later pictures is written by the seed with a stored route.
import { openFleet, seed, PLACES } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out, viewport: { width: 1360, height: 1750 } });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const p = s.panel;
const TRUCK = 'CEDAR FORK TRUCKING LLC';
const openTruck = async () => {
  await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
  await s.row(TRUCK).click(); await s.settle(3000);
};

// 1. A truck with two trips and the Consolidate button.
await openTruck();
console.log('PANEL', (await p.innerText()).replace(/\n+/g, ' / ').slice(0, 1600));
const pb = await p.boundingBox();
const tabs = await p.getByRole('tablist').boundingBox(); const cb = await btn('Consolidate', p).boundingBox();
await s.snap('01-consolidate-button', { clip: { x: pb.x, y: tabs.y - 12, w: pb.width, h: cb.y + cb.height + 60 - (tabs.y - 12) }, pad: 14, marks: [
  [1, btn('Consolidate', p)],
] });

// 2 and 3. The window: loads, then the stop order.
await btn('Consolidate', p).click();
const dlg = page.getByRole('dialog'); await dlg.waitFor(); await page.waitForTimeout(1200);
await dlg.getByLabel('Trip name').fill('Wednesday Georgia run'); await page.waitForTimeout(300);
console.log('MODAL', (await dlg.innerText()).replace(/\n+/g, ' / ').slice(0, 1800));
const db = await dlg.boundingBox();
const stopH = dlg.getByRole('heading', { name: 'Stop order' });
const sb = await stopH.boundingBox();
const free = dlg.getByText('Loads with no truck yet. Picked ones are assigned to this truck.').locator('..');
await s.snap('02-pick-the-loads', { clip: { x: db.x, y: db.y, w: db.width, h: sb.y - 10 - db.y }, pad: 20, marks: [
  [1, [dlg.getByLabel('Trip name'), dlg.getByText('Optional. Shown on the fleet map and the truck panel.')]],
  [2, dlg.locator('label').filter({ hasText: 'NL-4109' }).first().locator('xpath=ancestor::ul[1]')],
  [3, free],
  [4, dlg.getByText(/^\d of 6$/)],
] });
const rows = dlg.locator('ol > li');
const total = dlg.getByText(/^About .* mi/).locator('..');
await s.snap('03-stop-order', { clip: { x: db.x, y: sb.y - 14, w: db.width, h: db.y + db.height - (sb.y - 14) }, pad: 20, marks: [
  [1, rows.first().locator('div.min-w-0').first()],
  [2, [btn('Move stop 2 up', dlg), btn('Move stop 2 down', dlg)]],
  [3, btn('Time order', dlg)],
  [4, total],
  [5, btn('Create trip', dlg)],
] });
await btn('Cancel', dlg).click(); await page.waitForTimeout(400);

// 4 and 5. The saved trip (written by the seed): the card in the truck panel and the numbered stops on the map.
seed(out, '--consolidated');
await openTruck();
console.log('PANEL2', (await p.innerText()).replace(/\n+/g, ' / ').slice(0, 1800));
const card = p.getByText(/^Consolidated trip · /).locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
const cardB = await card.boundingBox();
await s.snap('04-consolidated-trip-card', { clip: { x: pb.x, y: cardB.y - 14, w: pb.width, h: cardB.height + 28 }, pad: 14, marks: [
  [1, [card.getByText(/^Consolidated trip · /), card.getByText(/loads · /)]],
  [2, card.locator('ol')],
  [3, card.getByRole('button', { name: /^Mark stop 1/ })],
  [4, btn('Edit stops', card)],
] });

// The map: close the panel so the whole trip is in view.
await page.setViewportSize({ width: 1720, height: 900 }); await s.settle(1500);
await btn('Show route', p).click().catch(() => {}); await s.settle(3500);
const legend = page.getByText('Consolidated trip stop').first();
const mb = await s.mapBox.boundingBox(); const pb2 = await p.boundingBox();
const mapClip = { x: pb2.x + pb2.width + 8, y: mb.y, w: mb.x + mb.width - (pb2.x + pb2.width + 8), h: mb.height };
console.log('LEGEND', await legend.count(), JSON.stringify(mapClip));
await s.snap('05-stops-on-the-map', { clip: mapClip, pad: 0, marks: [
  [1, legend],
] });

// 6. Edit the saved trip.
await page.setViewportSize({ width: 1360, height: 1750 }); await s.settle(1200);
await btn('Edit stops', p).click(); await dlg.waitFor(); await page.waitForTimeout(1200);
console.log('EDIT', (await dlg.innerText()).replace(/\n+/g, ' / ').slice(0, 1800));
await s.snap('06-edit-the-trip', { clip: dlg, pad: 20, marks: [
  [1, btn('Take off', dlg).first()],
  [2, dlg.getByLabel('Add a load to this trip')],
  [3, [btn('Move stop 2 up', dlg), btn('Move stop 2 down', dlg)]],
  [4, btn('Ungroup', dlg)],
  [5, btn('Save', dlg)],
] });
await btn('Cancel', dlg).click();
void PLACES;
await s.close();
