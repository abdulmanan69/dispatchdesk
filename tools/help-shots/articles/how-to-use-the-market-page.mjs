// Help article: How to use the Market page. All outside data (fuel prices, FMCSA counts, weather, holidays) is fictional
// and answered in the browser by _leadsB.mjs, so no outside service is asked. Spot rates are saved to the demo copy.
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3], viewport: { width: 1120, height: 5200 } });
const { page } = s;
const main = page.locator('main');
const sec = (t) => page.locator(`xpath=//main//h2[normalize-space()="${t}"]/ancestor::section[1]`);
const union = async (...locs) => {
  const bs = []; for (const l of locs) { const b = await l.first().boundingBox(); if (b) bs.push(b); }
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.width)) - x, h: Math.max(...bs.map((b) => b.y + b.height)) - y };
};
await s.go('/app/market');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
await main.getByText('Diesel, U.S. average').waitFor();
await page.waitForTimeout(1500);

// 01 fuel
const diesel = main.getByText('Diesel, U.S. average').locator('xpath=ancestor::section[1]');
const gas = main.getByText(/gasoline/i).first().locator('xpath=ancestor::section[1]');
const region = sec('By region');
await page.setViewportSize({ width: 1500, height: 2000 }); await page.waitForTimeout(600);
await s.snap('01-fuel-prices', { clip: await union(main.getByRole('heading', { level: 1 }), diesel, gas, region), marks: [
  [1, diesel], [2, gas], [3, region],
] });

await page.setViewportSize({ width: 1120, height: 5200 }); await page.waitForTimeout(600);
// 02 map by time zone
const mapCard = sec('Map');
const toggle = main.getByLabel('Color states by');
const svg = main.getByRole('img', { name: 'Map of US states' });
await s.snap('02-map-time-zones', { clip: mapCard, marks: [
  [1, toggle], [2, svg], [3, main.getByText('Pick a state').locator('xpath=..')],
] });

// 03 carriers and a state
await toggle.getByText('Carriers', { exact: true }).click();
await page.waitForTimeout(500);
await svg.locator('[aria-label^="Texas"]').click();
await main.getByRole('link', { name: 'Find carriers here' }).waitFor();
await page.waitForTimeout(600);
const panel = main.getByRole('link', { name: 'Find carriers here' }).locator('xpath=ancestor::div[contains(@class,"space-y-4")][1]');
await s.snap('03-state-panel', { clip: mapCard, marks: [
  [1, toggle.getByText('Carriers', { exact: true })],
  [2, svg.locator('[aria-label^="Texas"]')],
  [3, panel.locator('dl')],
  [4, main.getByRole('link', { name: 'Find carriers here' })],
  [5, main.getByRole('link', { name: 'Open my carriers' })],
] });

// 04 rankings
const best = sec('Best states to hunt carriers'), cov = sec('Your coverage'), spot = sec('Spot rates');
await page.setViewportSize({ width: 1500, height: 5200 }); await page.waitForTimeout(600); // wider cards: the rate fields fit
await s.snap('04-best-states-coverage', { clip: await union(best, cov), marks: [[1, best], [2, cov]] });

// 05 / 06 spot rates
if (await spot.getByRole('button', { name: 'Update' }).count()) await spot.getByRole('button', { name: 'Update' }).click();
const rate = (l) => spot.locator('label').filter({ hasText: l }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await rate('Van').locator('input').fill('2.05');
await rate('Reefer').locator('input').fill('2.41');
await rate('Flatbed').locator('input').fill('2.48');
await s.snap('05-spot-rates-enter', { clip: spot, marks: [
  [1, spot.getByRole('link', { name: /DAT Trendlines/ })],
  [2, [rate('Van'), rate('Flatbed')]],
  [3, spot.getByRole('button', { name: 'Save rates' })],
] });
await spot.getByRole('button', { name: 'Save rates' }).click();
await spot.getByText(/Entered by you/).waitFor();
await page.waitForTimeout(1500);
await page.evaluate(() => document.querySelectorAll('[role=status],[role=alert]').forEach((e) => { if (/Rates saved/.test(e.textContent)) e.style.display = 'none'; }));
await s.snap('06-spot-rates-saved', { clip: spot, marks: [
  [1, spot.getByText('per mile').first().locator('xpath=../..')],
  [2, spot.getByText(/Entered by you/)],
  [3, spot.getByRole('button', { name: 'Update' })],
] });

await page.setViewportSize({ width: 1120, height: 5200 }); await page.waitForTimeout(600);
// 07 weather alerts
const wx = sec('Weather alerts');
await wx.getByText(/Advisory|Watch|Warning/).first().waitFor();
await s.snap('07-weather-alerts', { clip: wx, marks: [
  [1, (await wx.getByRole('button', { name: /^Remove / }).all()).slice(0, 8).map((l) => l.locator('xpath=..'))],
  [2, wx.getByRole('combobox', { name: 'Add a state' })],
  [3, wx.getByRole('combobox', { name: 'Severity' })],
  [4, wx.locator('li').first()],
] });

// 08 weather at a stop
const stop = sec('Weather at a stop');
await stop.getByRole('textbox', { name: 'City or address' }).fill('Nashville');
await page.waitForTimeout(1200);
const opt = stop.getByText(/Nashville.*(TN|Tennessee)/).first();
await opt.waitFor();
await s.snap('08-weather-stop-search', { clip: stop, marks: [
  [1, stop.getByRole('textbox', { name: 'City or address' })],
  [2, opt],
] });
await opt.click();
await stop.getByText(/°F/).first().waitFor();
await page.waitForTimeout(500);
await s.snap('09-weather-stop-result', { clip: stop, marks: [
  [1, stop.getByText(/°F/).first().locator('xpath=ancestor::div[1]')],
] });

// 10 holidays
const hol = sec('Upcoming holidays');
await s.snap('10-holidays', { clip: hol, marks: [[1, hol.locator('li').first()]] });

// 11 data sources (top of the table)
const src = sec('Data sources');
const sb = await src.boundingBox();
await s.snap('11-data-sources', { clip: { x: sb.x, y: sb.y, w: sb.width, h: 300 }, marks: [[1, src.getByText('Status', { exact: true })], [2, src.getByRole('link', { name: /Terms/ }).first()]] });
await s.close();
