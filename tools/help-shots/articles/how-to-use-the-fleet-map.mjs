// Help article "How to use the Fleet map": screenshots from the batch demo copy b07 (fictional trucks and loads).
//   node tools/help-shots/articles/how-to-use-the-fleet-map.mjs <port> <raw dir>
import { openFleet, seed, PLACES } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
// "Loads out of ..." in an empty truck's panel reads the workspace's own past loads; the server adds FMCSA census counts
// (an outside request), so the answer is given here in the server's shape, from fictional past loads.
const reload = () => ({
  state: 'OK', city: 'Tulsa', days: 365, loadsConsidered: 3, customerLanes: [], fmcsa: null,
  brokers: [{ broker: { id: 'demo-broker', companyName: 'Lone Star Freight Brokerage', contactName: 'Carla Jennings', phone: null, email: null, daysToPay: 28, paymentTerms: null }, loads: 2, cityLoads: 1, lastLoadAt: '2026-12-09T15:00:00Z', lastRateCents: 82000, lastRpm: 3.15, avgRpm: 2.98, topDestinations: ['Dallas, TX', 'Wichita, KS'] }],
  lanes: [{ destState: 'TX', loads: 2, avgRpm: 3.02, lastLoadAt: '2026-12-09T15:00:00Z', topCities: ['Dallas', 'Fort Worth'] }, { destState: 'KS', loads: 1, avgRpm: 2.71, lastLoadAt: '2026-11-20T15:00:00Z', topCities: ['Wichita'] }],
});
const s = await openFleet({ port, out, viewport: { width: 1360, height: 1000 }, extra: { 'GET /api/truck-posts/reload-ideas': reload } });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const aside = page.locator('aside').filter({ has: page.getByLabel('Search trucks') });
const legend = page.getByText('Road ahead').locator('..');

await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();

// 1. The whole page.
const nav = page.getByRole('navigation').getByRole('link', { name: 'Fleet map', exact: true });
await nav.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await s.snap('01-fleet-map', { marks: [
  [1, nav],
  [2, [btn('Find trucks near'), btn('Plan a trip')]],
  [3, page.locator('button[aria-pressed]').filter({ hasText: 'Available' }).first().locator('..')],
  [4, aside],
  [5, s.toolbar],
  [6, legend],
] });

// 2. The truck list and its filters.
await s.snap('02-truck-list', { clip: aside, marks: [
  [1, page.getByLabel('Search trucks')],
  [2, [page.getByLabel('Equipment'), page.getByLabel('Available')]],
  [3, aside.getByText(/of \d+ trucks/)],
  [4, aside.getByText('All carriers').locator('xpath=ancestor::label[1]')],
  [5, s.row('RED RIVER TRANSPORT LLC')],
  [6, s.row('IRON MESA LOGISTICS LLC').getByText(/^in /)],
] });

// 3. The map: pins, routes, layers.
const openDot = await s.at(PLACES.littleRock.lat, PLACES.littleRock.lng, 40);
await s.snap('03-map-and-layers', { clip: s.mapBox, pad: 0, marks: [
  [1, btn('Fit all', s.toolbar)],
  [2, s.toolbar.getByRole('button', { name: 'Full screen' })],
  [3, s.toolbar.getByText(/\d+ live/)],
  [4, s.layer('Trucks').locator('..')],
  [5, s.pin('RED RIVER'), { pad: 14 }],
  [6, openDot],
  [7, legend],
] });

// 4 and 5. A truck with a live trip: the panel, top and bottom.
await page.setViewportSize({ width: 1360, height: 1750 });
await s.row('RED RIVER TRANSPORT LLC').click(); await s.settle(3000);
const p = s.panel;
const pb = await p.boundingBox();
const tabs = await p.getByRole('tablist').boundingBox();
const tripLine = await btn('Mark delivered', p).boundingBox();
const cut = tripLine.y + tripLine.height + 22;
await s.snap('04-truck-panel', { clip: { x: pb.x, y: pb.y, w: pb.width, h: cut - pb.y }, pad: 14, marks: [
  [1, p.getByText('RED RIVER TRANSPORT LLC').locator('xpath=ancestor::div[2]')],
  [2, [p.getByText('Location', { exact: true }), p.getByText(/local · CT/)]],
  [3, [p.getByText('Live GPS').first(), p.getByText('Phone GPS ±9 m')]],
  [4, [p.getByRole('button', { name: 'Call' }).or(p.getByRole('link', { name: 'Call' })), p.getByRole('button', { name: 'Live link' })]],
  [5, { x: tabs.x, y: tabs.y, w: tabs.width, h: tabs.height }],
  [6, [p.getByText('In transit', { exact: true }).first(), btn('Mark delivered', p)]],
] });
await s.snap('05-trip-progress', { clip: { x: pb.x, y: cut - 6, w: pb.width, h: pb.y + pb.height - cut + 6 }, pad: 14, marks: [
  [1, [p.getByText(/mi driven/), p.getByText(/mi to go/)]],
  [2, [p.getByText('Drive ETA'), p.getByText(/Planning estimate/)]],
  [3, [p.getByText('Last contact'), btn('Log check call', p)]],
  [4, [p.getByText(/^Delivery · Dallas/), p.getByText(/^ETA /)]],
  [5, [p.getByText('Hours left', { exact: true }), p.getByText(/From the driver/)]],
  [6, [btn('Plan trip', p), btn('Tracking link', p)]],
  [7, [p.getByText('Paperwork'), p.getByText('From driver')]],
] });

// 6. Updates tab.
await page.setViewportSize({ width: 1360, height: 1300 }); await s.settle(1200);
await p.getByRole('tab', { name: 'Updates' }).click(); await page.waitForTimeout(900);
await s.snap('06-updates-tab', { clip: p, pad: 14, marks: [
  [1, p.getByRole('tab', { name: 'Updates' })],
  [2, p.getByText('Loaded', { exact: true }).last().locator('xpath=ancestor::li[1]')],
] });

// 7. More tab.
await p.getByRole('tab', { name: 'More' }).click(); await page.waitForTimeout(500);
await p.getByRole('button', { name: /last 24 h trail/ }).click(); await s.settle(1500);
const mb = await p.boundingBox();
await s.snap('07-more-tab', { clip: { x: mb.x - 12, y: mb.y - 56, w: mb.width + 330, h: mb.height + 80 }, pad: 0, marks: [
  [1, btn('Update status or location', p)],
  [2, p.getByRole('button', { name: /last 24 h trail/ })],
  [3, [p.getByRole('link', { name: 'Notes' }), p.getByRole('link', { name: 'Carrier profile' })]],
] });

// 8. Update truck (status, location, available from). Nothing is saved.
await btn('Update status or location', p).click(); await page.waitForTimeout(900);
const d = s.drawer;
await d.getByRole('button', { name: 'Tomorrow 8 AM' }).click().catch(() => {});
await page.waitForTimeout(400);
const db = await d.boundingBox(); const sv = await d.getByRole('button', { name: 'Save truck' }).boundingBox();
await s.snap('08-update-truck', { clip: { x: db.x, y: db.y, w: db.width, h: sv.y + sv.height + 18 - db.y }, pad: 14, marks: [
  [1, d.getByRole('button', { name: 'Available', exact: true }).locator('..')],
  [2, [d.getByText('Location', { exact: true }), d.getByRole('button', { name: 'Pick on the map' }), d.getByText(/^-?\d+\.\d+, -?\d+\.\d+$/)]],
  [3, [d.getByText('Available from'), d.getByRole('button', { name: 'Clear' }), d.getByRole('button', { name: '+2 days' })]],
  [4, d.getByRole('button', { name: 'Save truck' })],
] });
console.log('EDITOR', (await d.innerText()).replace(/\n+/g, ' / ').slice(0, 600));
await d.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(500);
await p.getByRole('button', { name: 'Close' }).click().catch(() => {});
await page.setViewportSize({ width: 1360, height: 1000 });
await btn('Fit all', s.toolbar).click(); await s.settle(2500);

// 9. An open load on the map.
const dot = await s.at(PLACES.littleRock.lat, PLACES.littleRock.lng, 40);
await page.mouse.click(dot.x + 20, dot.y + 20); await s.settle(1200);
const mp = await s.mapBox.boundingBox();
await s.snap('09-open-load', { clip: { x: mp.x, y: mp.y, w: mp.width, h: 440 }, pad: 0, marks: [
  [1, dot],
  [2, d.getByText('Open load', { exact: true }).locator('xpath=ancestor::div[2]')],
  [3, btn('Find trucks near', d)],
  [4, d.getByRole('link', { name: 'Open load' })],
] });

// 10. Find trucks near the load's pickup.
await btn('Find trucks near', d).click(); await s.settle(1500);
console.log('NEAR', (await d.innerText()).replace(/\n+/g, ' / ').slice(0, 900));
const first = d.locator('li').first();
await s.snap('10-find-trucks-near', { clip: { x: mp.x, y: mp.y, w: mp.width, h: 660 }, pad: 0, marks: [
  [1, [d.getByText('Pickup', { exact: true }), d.getByRole('combobox').first().or(d.locator('input').first())]],
  [2, [d.getByText('Equipment', { exact: true }), d.getByText('500 miles').locator('..')]],
  [3, first],
  [4, first.getByRole('button', { name: 'Check' })],
  [5, first.getByRole('button', { name: 'Plan' })],
] });
await d.getByRole('button', { name: 'Close' }).first().click(); await page.waitForTimeout(400);

// 11. A truck with no trip.
await page.setViewportSize({ width: 1360, height: 1300 });
await s.row('TRI-RIVER CARRIERS LLC').click(); await s.settle(2500);
console.log('EMPTY', (await p.innerText()).replace(/\n+/g, ' / ').slice(0, 900));
const foot = await p.getByText(/Rates and lanes above come only/).boundingBox().catch(() => null);
const eb = await p.boundingBox();
await s.snap('11-empty-truck', { clip: { x: eb.x, y: eb.y, w: eb.width, h: (foot ? foot.y - 14 : eb.y + eb.height) - eb.y }, pad: 14, marks: [
  [1, p.getByText(/Position set by dispatch/)],
  [2, p.getByRole('button', { name: 'Share live location' })],
  [3, [btn('Plan trip', p), p.getByRole('link', { name: 'Post truck' })]],
  [4, [p.getByText(/^Loads out of/), p.getByText('Dallas, Fort Worth'), p.getByText(/^Carla Jennings/)]],
] });
await p.getByRole('button', { name: 'Close' }).click(); await page.waitForTimeout(400);

// 12. Week board.
await page.setViewportSize({ width: 1360, height: 1000 });
const board = s.card(page.getByText('Week board'));
await board.scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
console.log('BOARD', (await board.innerText()).replace(/\n+/g, ' / ').slice(0, 500));
await s.snap('12-week-board', { clip: board, marks: [
  [1, [board.getByRole('button', { name: 'Previous week' }), board.getByRole('button', { name: 'Next week' })]],
  [2, board.getByText('Planned', { exact: true }).locator('..')],
  [3, board.getByText('RED RIVER TRANSPORT LLC').first()],
  [4, board.locator('[title*="Macon"]').first()],
  [5, board.getByRole('button', { name: 'Hide' })],
] });
await s.close();
