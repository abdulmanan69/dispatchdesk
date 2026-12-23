// Screenshots for /help/how-to-use-dispatch-tools. Demo workspace maya.03.
//   node tools/help-shots/articles/how-to-use-dispatch-tools.mjs <port> "<raw dir>"
// Ten of the eleven tools work in the browser only. The FMCSA lookup normally asks FMCSA through the server; here that
// request is answered in the browser with a fictional carrier, so the demo server never calls out. Nothing is saved:
// "Add to CRM" is marked but not clicked.
import { open } from '../lib.mjs';

const W = 1280;
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.03@northline-dispatch.test', viewport: { width: W, height: 1300 } });
const { page } = s;
await page.route(/\/api\/discovery\/lookup/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
  record: {
    companyName: 'BLUE HERON HAULING LLC', dbaName: null, dotNumber: '4098217', mcNumber: '1620418', existsInCrm: false, existingId: null,
    authorityStatus: 'active', authority: { status: 'active', label: 'Authority active · insurance on file' }, operatingStatus: 'Authority active · insurance on file',
    usdotStatus: 'active', authorityDate: '2024-03-18T00:00:00.000Z', fleetSize: 3, drivers: 3, phone: '(918) 555-0164', email: 'dispatch@blueheronhauling.test',
    address: '4120 E Pine St', city: 'Tulsa', state: 'OK', zip: '74115', carrierOperation: 'Interstate', classification: 'Authorized For Hire',
  },
  sources: ['fmcsa_census', 'fmcsa_licensing'], retrievedAt: '2026-12-22T15:42:00.000Z',
}) }));
await page.route(/\/api\/discovery\/save/, (r) => r.abort());

const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const nav = page.getByRole('navigation', { name: 'Tools' });
const card = page.locator('section', { has: page.locator('header') }).filter({ hasNot: page.getByRole('navigation') }).last();
const field = (label) => card.getByText(label, { exact: true }).first().locator('xpath=ancestor::div[contains(concat(" ", @class, " "), " space-y-1 ")][1]');
const inp = (label) => field(label).locator('input').first();
const formula = card.locator('p.font-mono').first();
const results = card.locator('div.rounded-xl.border.bg-bg').first();
const inputsGrid = card.locator('div.grid.gap-4').first();
const hideFab = () => page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (getComputedStyle(el).position === 'fixed' && /^\s*AI\s*Map\s*$/.test(el.textContent || '')) el.style.display = 'none'; } });
const head = page.getByRole('heading', { name: 'Dispatch tools', exact: true });
const tool = async (label) => { await nav.getByRole('link', { name: label, exact: true }).click(); await card.getByRole('heading', { name: label, exact: true }).waitFor(); await page.waitForTimeout(350); };
const blur = () => head.click();

await s.go('/app/tools');
await nav.getByRole('link', { name: 'Rate per mile' }).waitFor();
await page.waitForTimeout(500);
await hideFab();

// 01 The page, with the first tool
await inp('Fuel price ($/gal)').fill('3.412');
await inp('Dispatch fee (%)').fill('8');
await blur();
const hb = await s.box(head); const nb = await s.box(nav); const cb = await s.box(card);
await s.snap('01-tools-page', { clip: { x: hb.x - 16, y: hb.y - 16, w: W - hb.x, h: Math.max(nb.y + nb.h, cb.y + cb.h) - hb.y + 32 }, pad: 0, marks: [
  [1, nav],
  [2, inputsGrid],
  [3, formula],
  [4, results],
  [5, page.getByRole('link', { name: 'Full rate calculator' })],
] });

// 02 Compare loads
await tool('Compare loads');
const third = card.getByRole('textbox', { name: 'Load 3 name' }).locator('xpath=..');
await third.locator('input[type=number]').nth(0).fill('2400');
await third.locator('input[type=number]').nth(1).fill('905');
await third.locator('input[type=number]').nth(2).fill('20');
await blur();
const first = card.getByRole('textbox', { name: 'Load 1 name' }).locator('xpath=..');
await s.snap('02-compare-loads', { clip: card, marks: [
  [1, card.getByRole('textbox', { name: 'Load 1 name' })],
  [2, first.locator('div.space-y-3')],
  [3, first.locator('dl')],
  [4, card.getByText('Best all-in rate')],
] });

// 03 Break-even rate
await tool('Break-even rate');
await inp('Fuel price ($/gal)').fill('3.412');
await inp('Driver pay ($/mi)').fill('0.55');
await inp('Insurance ($/month)').fill('1200');
await inp('Truck and trailer payment ($/month)').fill('2100');
await inp('Other fixed costs ($/month)').fill('350');
await blur();
const u = async (...ls) => { const bs = []; for (const l of ls) bs.push(await s.box(l)); const x = Math.min(...bs.map((b) => b.x)); const y = Math.min(...bs.map((b) => b.y)); return { x, y: y + 2, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y - 4 }; };
await s.snap('03-break-even', { clip: card, marks: [
  [1, await u(field('Fuel price ($/gal)'), field('Driver pay ($/mi)'))],
  [2, await u(field('Insurance ($/month)'), field('Miles driven per month'))],
  [3, await u(field('Trip loaded miles'), field('Trip deadhead miles'))],
  [4, field('Target margin (%)')],
  [5, results],
] });

// 04 Deadhead cost
await tool('Deadhead cost');
await inp('Fuel price ($/gal)').fill('3.412');
await inp('Other cost ($/mi)').fill('0.18');
await blur();
await s.snap('04-deadhead-cost', { clip: card, marks: [[1, inputsGrid], [2, results]] });

// 05 Trip fuel cost
await tool('Trip fuel cost');
await inp('Fuel price ($/gal)').fill('3.412');
await blur();
await s.snap('05-trip-fuel-cost', { clip: card, marks: [[1, inputsGrid], [2, results]] });

// 06 Detention
await tool('Detention');
await inp('Arrived (checked in)').fill('2026-12-22T08:00');
await inp('Departed (loaded or empty)').fill('2026-12-22T12:30');
await blur();
await s.snap('06-detention', { clip: card, marks: [
  [1, await u(field('Arrived (checked in)'), field('Departed (loaded or empty)'))],
  [2, field('Free time (hours)')],
  [3, field('Detention rate ($/hr)')],
  [4, results],
] });

// 07 Factoring cost
await tool('Factoring cost');
await s.snap('07-factoring-cost', { clip: card, marks: [[1, inputsGrid], [2, results]] });

// 08 Dispatcher earnings
await tool('Dispatcher earnings');
await inp('Trucks you dispatch').fill('4');
await blur();
await s.snap('08-dispatcher-earnings', { clip: card, marks: [[1, inputsGrid], [2, results]] });

// 09 Time zone board
await tool('Time zone board');
await s.pick(field('What time is it in').getByRole('combobox'), 'GA').catch(async () => { await field('What time is it in').locator('select').selectOption('GA'); });
await page.waitForTimeout(300);
await s.snap('09-time-zone-board', { clip: card, marks: [
  [1, card.locator('ul.divide-y').first()],
  [2, field('What time is it in')],
  [3, results],
] });

// 10 Unit converter
await tool('Unit converter');
await s.snap('10-unit-converter', { clip: card, marks: [
  [1, field('Convert')],
  [2, field('lbs')],
  [3, field('kg')],
] });

// 11 FMCSA lookup
await tool('FMCSA lookup');
await inp('USDOT number').fill('4098217');
await btn('Look up', card).click();
await card.getByText('BLUE HERON HAULING LLC').waitFor();
await page.waitForTimeout(400);
await s.snap('11-fmcsa-lookup', { clip: card, marks: [
  [1, field('Search by')],
  [2, field('USDOT number')],
  [3, btn('Look up', card)],
  [4, card.locator('dl').first()],
  [5, btn('Add to CRM', card)],
  [6, card.getByRole('link', { name: /SAFER snapshot/ })],
] });
await s.close();
