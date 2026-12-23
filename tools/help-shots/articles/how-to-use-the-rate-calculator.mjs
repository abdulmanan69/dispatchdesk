// Screenshots for /help/how-to-use-the-rate-calculator. Demo workspace maya.03 (fictional customers with rules, and
// its own past loads for the lane history).
//   node tools/help-shots/articles/how-to-use-the-rate-calculator.mjs <port> "<raw dir>"
// Road miles, place search and the diesel price normally come from outside services. Here every one of those requests
// is answered in the browser with fictional, realistic values, so the demo server never calls out. Nothing is saved:
// the New load window is opened and closed with Cancel.
import { open } from '../lib.mjs';

const W = 1280;
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.03@northline-dispatch.test', viewport: { width: W, height: 900 } });
const { page } = s;
const json = (r, body) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
const PLACES = {
  'fort worth': { label: 'Fort Worth, TX', city: 'Fort Worth', state: 'TX', lat: 32.7555, lng: -97.3308 },
  atlanta: { label: 'Atlanta, GA', city: 'Atlanta', state: 'GA', lat: 33.749, lng: -84.388 },
};
await page.route(/\/api\/market\/geocode/, (r) => {
  const q = (new URL(r.request().url()).searchParams.get('q') || '').toLowerCase();
  const hit = Object.entries(PLACES).find(([k]) => q.includes(k));
  return json(r, { items: hit ? [{ ...hit[1], precision: 'city', source: 'photon' }] : [], source: 'photon' });
});
await page.route(/\/api\/market\/route/, (r) => {
  const from = new URL(r.request().url()).searchParams.get('from') || '';
  // from the truck in Dallas to the pickup: short; from the pickup to Atlanta: the lane
  const dallas = from.startsWith('32.7767');
  return json(r, dallas ? { miles: 32, minutes: 38, durationHours: 0.6, geometry: [[-96.797, 32.7767], [-97.3308, 32.7555]], source: 'OSRM', estimate: false }
    : { miles: 812, minutes: 705, durationHours: 11.8, geometry: [[-97.3308, 32.7555], [-84.388, 33.749]], source: 'OSRM', estimate: false });
});
await page.route(/\/api\/market\/diesel/, (r) => json(r, { configured: true, price: 3.412, change: -0.018, period: '2026-12-21', region: 'R30', regionLabel: 'Gulf Coast', source: 'EIA', sourceUrl: 'https://www.eia.gov/petroleum/gasdiesel/' }));
await page.route(/\/api\/brokers\/verify/, (r) => r.abort());

const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const cardOf = (title) => page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) }).first();
const field = (root, label) => root.getByText(label, { exact: false }).first().locator('xpath=ancestor::div[contains(concat(" ", @class, " "), " space-y-1 ")][1]');
const union = async (...locs) => {
  const bs = []; for (const l of locs) bs.push(await s.box(l));
  const x = Math.min(...bs.map((b) => b.x)); const y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y };
};
const hideFab = () => page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (getComputedStyle(el).position === 'fixed' && /^\s*AI\s*Map\s*$/.test(el.textContent || '')) el.style.display = 'none'; } });

await page.setViewportSize({ width: W, height: 1500 });
await s.go('/app/loads/calculator');
const con = cardOf('Rate con or load details');
const details = cardOf('Load details');
const check = cardOf('Check against a carrier');
const breakdown = cardOf('Breakdown');
const tile = page.getByText('Rate per mile', { exact: true }).first().locator('xpath=..');
await details.getByText('Origin city').waitFor();
await page.waitForTimeout(600);
await hideFab();

// 01 The page
const head = page.getByRole('heading', { name: 'Rate calculator', exact: true });
const hb = await s.box(head); const db = await s.box(details); const bb = await s.box(breakdown);
await s.snap('01-calculator-page', { clip: { x: hb.x - 16, y: hb.y - 16, w: W - hb.x, h: Math.max(db.y + db.h, bb.y + bb.h) - hb.y + 32 }, pad: 0, marks: [
  [1, con.locator('header')],
  [2, details.locator('header')],
  [3, tile],
  [4, check.locator('header')],
  [5, breakdown.locator('header')],
  [6, btn('Reset')],
  [7, btn('Save as load')],
] });

// 02 Paste load text
const ta = con.getByRole('textbox', { name: 'Rate con or load text' });
await ta.fill('Fort Worth, TX to Atlanta, GA\nPickup 12/29 08:00-14:00\nDry van, 42,000 lbs, 812 mi\nRate: $1,900');
await btn('Fill in from text', con).click();
await con.getByText('Recognized:').waitFor();
await page.waitForTimeout(900);
await s.snap('02-load-text', { clip: con, marks: [
  [1, btn('Choose file', con)],
  [2, btn('Paste text', con)],
  [3, ta],
  [4, btn('Fill in from text', con)],
  [5, con.getByText('Recognized:').locator('xpath=..')],
] });

// Start over and type the same load by hand, to show what the page fills in by itself
await btn('Reset').click();
await page.waitForTimeout(400);
const picker = check.getByRole('combobox');
await picker.fill('Red River');
await page.getByRole('option', { name: /RED RIVER TRANSPORT LLC/ }).click();
await page.waitForTimeout(600);
const inp = (label) => field(details, label).locator('input').first();
await inp('Origin city').fill('Fort Worth');
await s.pick(field(details, 'Origin state').getByRole('combobox'), 'TX').catch(async () => { await field(details, 'Origin state').locator('select').selectOption('TX'); });
await inp('Destination city').fill('Atlanta');
await s.pick(field(details, 'Destination state').getByRole('combobox'), 'GA').catch(async () => { await field(details, 'Destination state').locator('select').selectOption('GA'); });
await inp('Pickup date').fill('2026-12-29');
await inp('Delivery date').fill('2026-12-31');
await inp('Total rate ($)').fill('1900');
await details.getByText(/Road miles from routing/).waitFor({ timeout: 8000 });
await details.getByText(/From the truck’s last position/).waitFor({ timeout: 8000 });
await details.getByText(/EIA weekly average/).waitFor({ timeout: 8000 });

// 03 Lane, dates, rate and miles
const lane = details.locator('fieldset').first();
await s.snap('03-lane-rate-miles', { clip: await union(details.locator('header'), field(details, 'Deadhead miles'), lane), pad: 14, marks: [
  [1, lane],
  [2, [field(details, 'Pickup date'), field(details, 'Delivery date')]],
  [3, field(details, 'Total rate ($)')],
  [4, field(details, 'Loaded miles')],
  [5, field(details, 'Deadhead miles')],
] });

// 04 Freight and costs
const sel = async (label, opt) => s.pick(field(details, label).getByRole('combobox'), opt).catch(async () => { await field(details, label).locator('select').selectOption({ label: opt }); });
await sel('Equipment', 'Dry van');
await inp('Commodity').fill('Packaged foods');
await head.click();
await inp('Weight (lbs)').fill('42000');
await inp('Detention hours').fill('2');
await inp('Detention rate ($/hr)').fill('50');
await head.click();
await inp('Truck MPG').fill('6.5');
await head.click();
await inp('Other costs ($)').fill('40');
await inp('Dispatch fee (%)').fill('8');
await head.click();
await page.waitForTimeout(500);
await s.snap('04-freight-and-costs', { clip: await union(field(details, 'Equipment'), field(details, 'Dispatch fee (%)'), field(details, 'Commodity'), field(details, 'Other costs ($)')), pad: 14, marks: [
  [1, field(details, 'Equipment')],
  [2, [field(details, 'Commodity'), field(details, 'Weight (lbs)')]],
  [3, [field(details, 'Detention hours'), field(details, 'Detention rate ($/hr)')]],
  [4, field(details, 'Fuel price ($/gal)')],
  [5, field(details, 'Truck MPG')],
  [6, field(details, 'Other costs ($)')],
  [7, field(details, 'Dispatch fee (%)')],
] });

// 05 Rate per mile
await s.snap('05-rate-per-mile', { clip: tile, pad: 14, marks: [
  [1, tile.locator('p').nth(1)],
  [2, tile.getByText(/÷/)],
  [3, tile.getByText(/^All-in/)],
] });

// 06 Check against a carrier
await check.getByText('Walk-away rate', { exact: true }).waitFor();
await s.snap('06-carrier-check', { clip: check, marks: [
  [1, check.getByRole('combobox').locator('xpath=ancestor::div[contains(concat(" ", @class, " "), " space-y-1 ")][1]')],
  [2, check.getByText(/^Min \$/).locator('xpath=..')],
  [3, check.locator('ul[aria-live]')],
  [4, check.getByText('Walk-away rate', { exact: true }).locator('xpath=ancestor::dl[1]')],
  [5, check.getByText('Your lane history (90 days)').locator('xpath=..')],
] });

// 07 Breakdown
const rowOf = (t) => breakdown.locator('dt', { hasText: t }).first().locator('xpath=..');
// groups of rows as boxes drawn a little inside the rows, so neighbouring marks do not overlap
const rows = async (...names) => { const u = await union(...names.map(rowOf)); return { x: u.x, y: u.y + 9, w: u.w, h: u.h - 18 }; };
await s.snap('07-breakdown', { clip: breakdown, marks: [
  [1, await rows('Rate per mile', 'All-in RPM')],
  [2, await rows('Total miles', 'Deadhead share')],
  [3, await rows('Detention pay', 'Gross revenue')],
  [4, await rows('Fuel cost', 'Other costs')],
  [5, await rows('Est. profit before dispatch fee')],
  [6, await rows(/^Dispatch fee$/, 'Carrier net')],
  [7, await rows('Profit per mile')],
] });

// 08 Save as load (opened only; closed without saving)
await page.setViewportSize({ width: W, height: 1700 });
await btn('Save as load').click();
const dlg = page.getByRole('dialog').first();
await dlg.getByText('Origin city').waitFor();
await page.waitForTimeout(900);
await hideFab();
await s.snap('08-save-as-load', { clip: dlg, marks: [
  [1, dlg.locator('header')],
  [2, dlg.locator('footer').getByRole('button').last()],
] });
await s.close();
