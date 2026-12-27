// Help article: How to estimate fuel cost and revenue for a trip. The diesel price is fictional and the trip math is
// done in the browser by _leadsB.mjs with the server's own formulas, so no outside service is asked.
// Uses the spot rates saved by how-to-use-the-market-page.mjs (run that one first).
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3], viewport: { width: 1120, height: 5200 } });
const { page } = s;
const main = page.locator('main');
const sec = (t) => page.locator(`xpath=//main//h2[normalize-space()="${t}"]/ancestor::section[1]`);
await s.go('/app/market');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
await main.getByText('Diesel, U.S. average').waitFor();
await page.waitForTimeout(1500);
const trip = sec('Trip fuel planner');
const f = (label) => trip.locator('label').filter({ hasText: new RegExp('^' + label.replace(/[()$/]/g, '\\$&') + '$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
const put = async (loc, v) => { await loc.fill(v); await page.keyboard.press('Escape'); await page.waitForTimeout(150); };

await put(trip.getByRole('combobox', { name: 'Origin' }).or(trip.getByLabel('Origin', { exact: true })).first(), 'Dallas, TX');
await put(trip.getByLabel('Destination', { exact: true }).first(), 'Atlanta, GA');
await trip.getByRole('button', { name: 'Add stop' }).click();
await put(trip.getByLabel('Stop 1', { exact: true }).first(), 'Jackson, MS');
await main.getByRole('heading', { level: 1 }).click();
await page.waitForTimeout(300);
await s.snap('01-trip-form', { clip: trip, marks: [
  [1, [trip.getByLabel('Origin', { exact: true }).first(), trip.getByLabel('Destination', { exact: true }).first()]],
  [2, [trip.getByRole('button', { name: 'Add stop' }), trip.getByRole('button', { name: 'Reverse' })]],
  [3, trip.getByLabel('Equipment')],
  [4, [f('Miles per gallon'), f('Tank (gal)')]],
  [5, [f('Miles'), f('Rate $/mile')]],
  [6, trip.getByRole('button', { name: 'Plan trip' })],
] });

await trip.getByRole('button', { name: 'Plan trip' }).click();
await trip.getByText('Miles (estimate)').waitFor();
await page.waitForTimeout(600);
const res = trip.getByText('Fuel per mile').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
const stat = (t) => res.getByText(t, { exact: true }).locator('xpath=..');
await s.snap('02-trip-result', { clip: res, pad: 20, marks: [
  [1, stat('Miles (estimate)')],
  [2, stat('Diesel')],
  [3, [stat('Fuel cost'), stat('Fuel per mile')]],
  [4, [stat('Revenue'), stat('After fuel')]],
  [5, res.getByText(/^A to B/).locator('xpath=..')],
] });

const mapCard = sec('Map');
const svg = main.getByRole('img', { name: 'Map of US states' });
await s.snap('03-route-on-map', { clip: svg, marks: [
  [1, { ...(await (async () => { const b = await svg.boundingBox(); return { x: b.x + b.width * 0.42, y: b.y + b.height * 0.52, w: b.width * 0.42, h: b.height * 0.3 }; })()) }],
] });

await f('Miles').locator('input').fill('802');
await f('Rate $/mile').locator('input').fill('2.30');
await trip.getByRole('button', { name: 'Plan trip' }).click();
await res.getByText(/The totals use the miles you entered/).waitFor();
await page.waitForTimeout(600);
await s.snap('04-your-own-numbers', { clip: await (async () => { const a = await f('Miles').boundingBox(); const b = await res.boundingBox(); const c = await trip.boundingBox(); return { x: c.x, y: a.y - 10, w: c.width, h: b.y + b.height - a.y + 30 }; })(), pad: 0, marks: [
  [1, [f('Miles'), f('Rate $/mile')]],
  [2, res.getByText('Miles', { exact: true }).locator('xpath=..')],
  [3, [res.getByText('Revenue', { exact: true }).locator('xpath=..'), res.getByText('After fuel', { exact: true }).locator('xpath=..')]],
] });
await s.close();
