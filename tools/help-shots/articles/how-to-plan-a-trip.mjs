// Help article "How to plan a trip on the Fleet map": screenshots from the batch demo copy b07 (fictional data).
//   node tools/help-shots/articles/how-to-plan-a-trip.mjs <port> <raw dir>
// The planner is filled in but not saved from the browser (saving would start a road lookup on the server); the saved
// trip of the last picture is written by the seed script with a stored route.
import { openFleet, seed, ROADS } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out, viewport: { width: 1360, height: 1000 } });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const d = s.drawer; const p = s.panel;
const part = async (from, to, padTop = 10, padBottom = 12) => {
  const a = await from.first().boundingBox(); const b = await to.first().boundingBox(); const db = await d.boundingBox();
  return { x: db.x, y: a.y - padTop, w: db.width, h: b.y + b.height + padBottom - (a.y - padTop) };
};

await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();

// 1. Two ways in: the page button, or Plan trip on a truck.
await s.row('TRI-RIVER CARRIERS LLC').click(); await s.settle(2500);
await s.snap('01-open-the-planner', { marks: [
  [1, s.row('TRI-RIVER CARRIERS LLC')],
  [2, btn('Plan trip', p)],
  [3, btn('Plan a trip')],
] });

// 2. Carrier, pickup and delivery.
await page.setViewportSize({ width: 1360, height: 1100 }); await s.settle(1500);
await btn('Plan trip', p).click(); await page.waitForTimeout(900);
const pickup = d.getByPlaceholder('Pickup city'); const delivery = d.getByPlaceholder('Delivery city');
await pickup.fill('Oklahoma'); await page.waitForTimeout(1200);
await page.getByRole('option', { name: 'Oklahoma City, OK', exact: true }).click(); await page.waitForTimeout(600);
await delivery.fill('Dallas'); await page.waitForTimeout(1200);
const list = page.getByRole('listbox');
await s.snap('02-pickup-and-delivery', { clip: await part(d.getByText('Plan next trip'), list, 14, 16), pad: 14, marks: [
  [1, [d.getByText('Carrier', { exact: true }), d.getByText(/^Truck now:/)]],
  [2, pickup],
  [3, d.getByTitle('Swap pickup and delivery')],
  [4, delivery],
  [5, list],
] });
await page.getByRole('option', { name: 'Dallas, TX', exact: true }).click(); await s.settle(2500);

// 3. Times, rate and costs, with the route preview on the map.
await d.getByLabel('Rate ($)').fill('780');
// A night run: pickup about three hours from now (the truck needs two for the empty miles), delivery seven hours later.
const wall = (ms) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Chicago', dateStyle: 'short', timeStyle: 'short' }).format(new Date(ms)).replace(' ', 'T');
const q15 = (h) => Math.round((Date.now() + h * 3600000) / 900000) * 900000;
await d.getByLabel('Pickup time').fill(wall(q15(3)));
await d.getByLabel('Delivery time').fill(wall(q15(10)));
await s.pick(d.getByLabel('Broker'), 'Lone Star Freight Brokerage').catch((e) => console.log('broker pick', e.message.slice(0, 80)));
await d.getByLabel('Reference #').fill('NL-4112');
await page.locator('body').click({ position: { x: 700, y: 30 } }).catch(() => {});
await s.settle(1500);
await btn('Fit all', s.toolbar).click(); await s.settle(2500);
await d.evaluate((el) => { el.scrollTop = 0; });
console.log('PLANNER', (await d.innerText()).replace(/\n+/g, ' / ').slice(0, 2600));
const mp = await s.mapBox.boundingBox(); const refB = await d.getByLabel('Reference #').boundingBox();
const line = ROADS.okcDallas.points; const mid = line[Math.floor(line.length * 0.55)];
await s.snap('03-times-rate-and-costs', { clip: { x: mp.x, y: mp.y, w: mp.width, h: refB.y + refB.height + 30 - mp.y }, pad: 0, marks: [
  [1, [d.getByLabel('Pickup time'), d.getByLabel('Delivery time'), d.getByText(/^Drive time about/)]],
  [2, [d.getByLabel('Rate ($)'), d.getByLabel('Equipment')]],
  [3, [d.getByLabel('MPG'), d.getByLabel('Diesel ($/gal)'), d.getByText(/^EIA /)]],
  [4, [d.getByLabel('Broker'), d.getByLabel('Reference #')]],
  [5, await s.at(mid[1], mid[0], 46)],
] });

// 4. Trip numbers and weather.
await page.setViewportSize({ width: 1360, height: 2100 }); await s.settle(1500);
const numbers = d.getByText('Trip numbers').locator('xpath=ancestor::div[2]');
await s.snap('04-trip-numbers', { clip: await part(numbers, numbers, 14, 14), pad: 14, marks: [
  [1, d.getByText(/^Road route/)],
  [2, [d.getByText('Loaded mi'), d.getByText('Total mi').locator('..')]],
  [3, [d.getByText('RPM loaded'), numbers.getByText('Drive ETA', { exact: true }).locator('..')]],
  [4, [d.getByText(/ gal · fuel/), d.getByText(/^After fuel/)]],
  [5, [d.getByText('Oklahoma City, OK', { exact: true }).last(), d.getByText('Dallas, TX', { exact: true }).last().locator('..')]],
] });

// 5. Legal ETA, load check and saving.
const legal = d.getByRole('region', { name: 'Legal ETA' });
await legal.getByText('How this is worked out').click(); await page.waitForTimeout(400);
await s.snap('05-legal-eta-and-save', { clip: await part(legal, btn('Save planned trip', d), 14, 16), pad: 14, marks: [
  [1, [legal.getByText('Drive ETA'), legal.getByText(/driving ·/)]],
  [2, legal.getByText(/^Pickup after about/)],
  [3, legal.locator('details')],
  [4, [legal.getByText(/hours assumed|Hours from|Hours left as/), btn('Hours left', legal)]],
  [5, d.getByRole('region', { name: 'Load check' })],
  [6, btn('Save planned trip', d)],
] });
await btn('Cancel', d).click(); await page.waitForTimeout(500);

// 6. The planned trip on the map (written by the seed script, with its stored road route).
seed(out, '--planned');
await page.setViewportSize({ width: 1360, height: 1000 });
await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
const dh = ROADS.tulsaOkc.points[Math.floor(ROADS.tulsaOkc.points.length * 0.5)];
const row = s.row('TRI-RIVER CARRIERS LLC');
await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
const box = page.locator('aside').filter({ has: page.getByLabel('Search trucks') }).locator('..');
await s.snap('06-planned-trip-on-the-map', { clip: box, pad: 8, marks: [
  [1, row],
  [2, await s.at(dh[1], dh[0], 44)],
  [3, await s.at(mid[1], mid[0], 44)],
] });
await s.close();
