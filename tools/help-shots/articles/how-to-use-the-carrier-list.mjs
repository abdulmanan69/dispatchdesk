// Help article: How to use the Carrier list. Demo data: _leadsB-seed.mjs.
//   node tools/help-shots/articles/how-to-use-the-carrier-list.mjs <port> <raw dir>
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
const main = page.locator('main');
const btn = (name) => page.getByRole('button', { name, exact: true });
const combo = (name) => page.getByRole('combobox', { name, exact: true });
const search = page.getByRole('textbox', { name: 'Search carriers', exact: true });
const listCard = () => s.card(search);

// 01 the page
await s.go('/app/carriers');
await s.snap('01-carrier-list', { clip: main, marks: [
  [1, search],
  [2, [combo('No activity'), page.getByRole('button', { name: /^Filters/ })]],
  [3, s.row('PINE BLUFF EXPRESS LLC')],
  [4, btn('Add carrier')],
  [5, [btn('Export CSV'), main.getByRole('link', { name: 'Import', exact: true })]],
] });

// 02 search
await search.fill('reefer');
await search.press('Enter');
await page.waitForTimeout(900);
await s.snap('02-search', { clip: listCard(), marks: [
  [1, search],
  [2, btn('Clear')],
] });
await btn('Clear').click(); await page.waitForTimeout(700);

// 03 the quick filters
await s.pick(combo('Stage'), 'Prospecting');
await s.pick(combo('No activity'), 'No email');
await page.waitForTimeout(500);
const days = page.getByRole('spinbutton', { name: 'In the last N days' });
await days.fill('30'); await days.press('Enter');
await page.waitForTimeout(900);
await s.snap('03-quick-filters', { clip: listCard(), marks: [
  [1, combo('Stage')],
  [2, combo('No activity')],
  [3, days],
  [4, combo('Authority')],
  [5, combo('Lead tier')],
  [6, btn('Clear')],
] });
await btn('Clear').click(); await page.waitForTimeout(700);

// 04 more filters
await page.getByRole('button', { name: /^Filters/ }).click();
await page.waitForTimeout(400);
const field = (label) => page.getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await s.pick(field('State').getByRole('combobox'), 'TX');
await page.waitForTimeout(800);
await s.snap('04-more-filters', { clip: listCard(), marks: [
  [1, page.getByRole('button', { name: /^Filters/ })],
  [2, field('State')],
  [3, field('Equipment')],
  [4, field('Tag')],
  [5, [field('Trucks min'), field('Trucks max')]],
  [6, [field('Authority age ≥ (mo)'), field('Authority age ≤ (mo)')]],
  [7, field('Assigned to')],
  [8, field('Source')],
] });
await btn('Clear').click(); await page.waitForTimeout(700);

// 05 every column (a wide window, so the whole table shows)
await page.setViewportSize({ width: 2240, height: 900 });
await s.go('/app/carriers');
const th = (name) => page.locator('table thead th').filter({ hasText: new RegExp(`^${name}$`) });
const r1 = s.row('GULF BREEZE REEFER INC');
await s.snap('05-columns', { clip: page.locator('table'), pad: 14, marks: [
  [1, [th('Carrier'), th('Lead score')]],
  [2, r1.locator('td').nth(1)],
  [3, r1.locator('td').nth(3)],
  [4, r1.locator('td').nth(4)],
  [5, [th('Authority'), th('Stage')]],
  [6, [th('Last call'), th('Last activity')]],
  [7, r1.locator('td').last()],
].map((m) => m), dim: 0.25 });
await page.setViewportSize({ width: 1120, height: 860 });

// 06 sorting and pages
await s.go('/app/carriers');
await page.locator('table thead').getByRole('button', { name: 'Trucks' }).click();
await page.waitForTimeout(600);
await page.locator('table thead').getByRole('button', { name: 'Trucks' }).click();
await page.waitForTimeout(900);
await page.setViewportSize({ width: 1120, height: 3600 });
await page.waitForTimeout(500);
const pager = page.getByText(/total · page/).locator('xpath=..');
const lastRows = page.locator('table tbody tr');
const n = await lastRows.count();
const top = await page.locator('table thead').boundingBox();
const bottom = await pager.boundingBox();
const head = { x: top.x, y: top.y, w: top.width, h: top.height };
// two crops would be nicer, but one picture keeps it simple: header row and first rows, then cut to the pager
const lc = await listCard().boundingBox();
await s.snap('06-sort', { clip: { x: lc.x, y: top.y, w: lc.width, h: 330 }, pad: 12, marks: [
  [1, page.locator('table thead').getByRole('button', { name: 'Trucks' })],
] });
await page.locator('table').evaluate((el) => { for (let e = el.parentElement; e; e = e.parentElement) if (e.scrollLeft) e.scrollLeft = 0; });
await page.waitForTimeout(300);
await s.snap('07-pages', { clip: { x: lc.x, y: (await lastRows.nth(n - 2).boundingBox()).y, w: lc.width, h: bottom.y + bottom.height - (await lastRows.nth(n - 2).boundingBox()).y }, pad: 12, marks: [
  [1, page.getByText(/total · page/)],
  [2, [page.getByRole('button', { name: 'Previous page' }), page.getByRole('button', { name: 'Next page' })]],
] });
await page.setViewportSize({ width: 1120, height: 860 });
void head;

// 08 select carriers
await s.go('/app/carriers');
await page.getByRole('checkbox', { name: 'Select all' }).check();
await page.waitForTimeout(500);
const bulk = page.getByRole('region', { name: 'Bulk actions' });
await s.snap('08-select', { clip: { x: (await listCard().boundingBox()).x, y: (await bulk.boundingBox()).y - 8, w: (await listCard().boundingBox()).width, h: 470 }, pad: 8, marks: [
  [1, page.getByRole('checkbox', { name: 'Select all' })],
  [2, page.locator('table tbody tr').first().getByRole('checkbox')],
  [3, bulk.getByRole('button', { name: /Select all \d+ matching carriers/ })],
  [4, bulk.getByText(/^\d+ selected$/)],
] });

// 09 the bulk action menu
await combo('Bulk action').click();
await page.waitForTimeout(400);
await s.snap('09-bulk-menu', { clip: { x: (await listCard().boundingBox()).x, y: (await bulk.boundingBox()).y - 8, w: (await listCard().boundingBox()).width, h: 560 }, pad: 8, marks: [
  [1, combo('Bulk action')],
  [2, page.getByRole('listbox')],
  [3, bulk.getByRole('button', { name: 'Apply' })],
  [4, bulk.getByRole('button', { name: 'Clear selection' }).last()],
] });
await page.keyboard.press('Escape');

// 10 nothing matches
await s.go('/app/carriers?q=zzz');
await s.snap('10-no-match', { clip: listCard(), marks: [
  [1, page.getByText('No carriers match these filters')],
  [2, btn('Clear')],
] });
await s.close();
