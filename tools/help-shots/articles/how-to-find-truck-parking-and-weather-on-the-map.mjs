// Help article "How to see weather and truck parking on the map": screenshots from the batch demo copy b07.
//   node tools/help-shots/articles/how-to-find-truck-parking-and-weather-on-the-map.mjs <port> <raw dir>
// Weather answers and the parking file are fictional fixtures (see _dispatchB-common.mjs): a fog advisory in east
// Texas, a flood watch in Georgia, and made-up parking places along the demo roads.
import { openFleet, seed } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out, viewport: { width: 1500, height: 900 } });
const { page } = s;
const p = s.panel;
const TRUCK = 'RED RIVER TRANSPORT LLC';
const mapClip = async () => { const b = await s.mapBox.boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };

await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
await page.getByRole('button', { name: 'Fit all' }).click(); await s.settle(2500);

// 1. Weather alerts at the trucks.
await s.layer('Weather').click(); await s.settle(3000);
await s.snap('01-weather-layer', { clip: await mapClip(), pad: 0, marks: [
  [1, s.layer('Weather')],
  [2, s.pin('RED RIVER'), { pad: 16 }],
  [3, [s.pin('CEDAR FORK'), s.pin('SAWGRASS')], { pad: 16 }],
] });
await s.layer('Weather').click(); await page.waitForTimeout(400);

// 2. The parking layer over the whole fleet.
await s.layer('Parking').click(); await s.settle(3500);
// The legend is longer with this layer on and a truck pin near Macon would sit on its new rows: move the map a little.
{ const m = await mapClip(); const cx = m.x + m.w * 0.45, cy = m.y + m.h * 0.75;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx - 70, cy + 20, { steps: 6 }); await page.mouse.move(cx - 150, cy + 40, { steps: 6 }); await page.mouse.up(); await s.settle(2500); }
const note = page.getByText(/^Truck parking ©/).first();
const legendRow = page.getByText('Truck stop', { exact: true }).first();
const legend3 = page.getByText('Truck parking', { exact: true }).last();
console.log('NOTE', await note.innerText().catch(() => 'none'));
await s.snap('02-parking-layer', { clip: await mapClip(), pad: 0, marks: [
  [1, s.layer('Parking')],
  [2, note],
  [3, [legendRow, page.getByText('Rest area', { exact: true }).first(), legend3]],
] });

// 3. Parking along the road ahead of one truck.
await page.setViewportSize({ width: 1720, height: 900 }); await s.settle(1500);
await s.row(TRUCK).click(); await s.settle(4000);
const card = page.getByRole('region', { name: 'Parking along this route' }).or(page.locator('section[aria-label="Parking along this route"]')).first();
console.log('CARD', (await card.innerText()).replace(/\n+/g, ' / '));
const pb = await p.boundingBox(); const mb = await s.mapBox.boundingBox();
const right = { x: pb.x + pb.width + 8, y: mb.y, w: mb.x + mb.width - (pb.x + pb.width + 8), h: mb.height };
await s.snap('03-parking-along-the-route', { clip: right, pad: 0, marks: [
  [1, card.locator('button').first()],
  [2, card.locator('ol')],
  [3, card.getByText(/^Space availability is not shown/)],
] });

// 4. One place: the list row flies the map to it and opens its card.
await card.locator('ol button').first().click(); await s.settle(3500);
const pop = page.locator('.maplibregl-popup-content').first();
console.log('POPUP', (await pop.innerText()).replace(/\n+/g, ' / '));
await s.snap('04-parking-place', { clip: right, pad: 0, marks: [
  [1, card.locator('ol li').first()],
  [2, pop],
  [3, pop.getByRole('link', { name: 'Open in Google Maps' })],
] });
await s.close();
