// Screenshots for /help/how-to-use-loads. Demo workspace maya.11 (run _dispatchA-prep.mjs on the copy first).
// Nothing is saved: the new load form is filled and then closed with Cancel.
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1440, height: 900 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const nav = (n) => page.locator('aside a, nav a').filter({ hasText: new RegExp(`^\\s*${n}\\s*\\d*\\s*$`) }).first();
const main = page.locator('main');
const dlg = page.getByRole('dialog');
const btn = (n, root = main) => root.getByRole('button', { name: n, exact: true }).or(root.getByRole('link', { name: n, exact: true })).first();
const tab = (n) => main.getByRole('tab', { name: new RegExp(`^${n}`) }).or(main.getByRole('button', { name: new RegExp(`^${n}$`) })).or(main.getByRole('link', { name: new RegExp(`^${n}$`) })).first();
const tr = (t) => main.locator('tbody tr', { hasText: t }).first();
const union = async (...ls) => { const bs = []; for (const l of ls) { const b = await s.box(l); if (!b) throw new Error('union: missing box'); bs.push(b); } const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y)); return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y }; };
const stat = (t) => s.card(main.getByText(t, { exact: true }).first());

await s.go('/app/loads', { wait: 2000 });
await hideFloat();
await nav('Loads').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await s.snap('01-loads-page', { marks: [
  [1, nav('Loads')],
  [2, btn('New load')],
  [3, [btn('Rate calculator'), btn('Import rate con')]],
  [4, [tab('Loads'), tab('Lane history')]],
  [5, [btn('List'), btn('Calendar')]],
  [6, [stat('Loads (filtered)'), stat('Average RPM')]],
] });

// filters
const search = main.getByPlaceholder('Search ref, city, commodity');
const combos = main.getByRole('combobox');
const statusF = main.getByLabel('Status', { exact: true }).or(combos.filter({ hasText: 'All statuses' })).first();
const paperF = combos.filter({ hasText: 'Any paperwork' }).first();
const originF = combos.filter({ hasText: 'Origin:' }).first();
const destF = combos.filter({ hasText: 'Dest:' }).first();
const sortF = combos.filter({ hasText: 'Newest pickup' }).first();
const dates = main.locator('input[type="date"]');
await statusF.click(); await page.waitForTimeout(300);
const lb = page.getByRole('listbox');
const fc = s.card(search); const fcb = await s.box(fc); const lbb = await s.box(lb);
await s.snap('02-filters', { clip: { x: fcb.x, y: fcb.y, w: fcb.w, h: Math.max(lbb.y + lbb.h + 16 - fcb.y, 300) }, pad: 8, marks: [
  [1, search],
  [2, [statusF, lb]],
  [3, paperF],
  [4, [originF, destF]],
  [5, [dates.first(), dates.nth(1)]],
  [6, sortF],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);

// the list
await page.setViewportSize({ width: 1440, height: 1700 }); await page.waitForTimeout(500);
const table = main.locator('table').first();
const r = tr('BCP-1187');
const tb = await s.box(table); const rb = await s.box(r);
await s.snap('03-load-list', { clip: { x: tb.x, y: tb.y, w: tb.w, h: rb.y + rb.h + 8 - tb.y }, pad: 10, marks: [
  [1, r.locator('td').nth(0)],
  [2, [r.locator('td').nth(4), r.locator('td').nth(6)]],
  [3, r.locator('td').nth(7)],
  [4, r.getByLabel('Load status')],
  [5, [r.getByRole('button', { name: 'Text carrier' }), r.getByRole('button', { name: 'Delete load' })]],
] });

// status list of one load
const r2 = tr('PLG-4471');
await r2.getByLabel('Load status').click(); await page.waitForTimeout(300);
const r2b = await s.box(r2); const l2 = await s.box(page.getByRole('listbox'));
await s.snap('04-change-status', { clip: { x: tb.x, y: Math.min(r2b.y, l2.y) - 6, w: tb.w, h: Math.max(l2.y + l2.h, r2b.y + r2b.h) + 14 - (Math.min(r2b.y, l2.y) - 6) }, pad: 10, marks: [
  [1, r2.getByLabel('Load status')],
  [2, page.getByRole('listbox')],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);

// board
await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(400);
await btn('Board').click(); await page.waitForTimeout(1800);
const col = (n) => main.locator('section[aria-label^="' + n + ',"]').first();
const mv = col('Booked').getByRole('button', { name: /^Move / }).first();
await mv.click(); await page.waitForTimeout(300);
await s.snap('05-board', { clip: await union(btn('List'), col('Planned'), col('Delivered')), pad: 14, marks: [
  [1, btn('Board')],
  [2, main.getByRole('switch')],
  [3, col('Booked').locator('xpath=./*[1]')],
  [4, [mv, page.getByRole('menu')]],
] });
await page.keyboard.press('Escape'); await page.mouse.click(700, 150); await page.waitForTimeout(300);

// calendar
await btn('Calendar').click(); await page.waitForTimeout(1800);
await page.setViewportSize({ width: 1440, height: 1500 }); await page.waitForTimeout(500);
const cal = s.card(btn('Month')).or(btn('Month').locator('xpath=ancestor::div[3]')).first();
// today is selected when the calendar opens; its label is built from the date so the script works on any day
const todayLabel = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
const day22 = main.locator(`[aria-label^="${todayLabel}"]`).first();
const legend = main.getByLabel('Status colors');
await s.snap('06-calendar', { clip: await union(btn('List'), legend), pad: 14, marks: [
  [1, [main.getByRole('button', { name: 'Previous month' }), btn('Today')]],
  [2, [btn('Month'), btn('Week')]],
  [3, day22],
  [4, main.locator(`section[aria-label^="${todayLabel}"]`).last()],
  [5, legend],
] });
await page.setViewportSize({ width: 1280, height: 1250 });

// new load form
await btn('List').click(); await page.waitForTimeout(800);
await btn('New load').click(); await dlg.waitFor(); await page.waitForTimeout(1200);
const f = (l, n = 0) => dlg.getByLabel(l, { exact: false }).nth(n);
await f('Reference #').fill('LSF-3655');
await s.pick(f('Broker'), 'Lone Star Freight Brokerage');
const cp = dlg.getByPlaceholder('Search carriers by name, MC or DOT');
await cp.fill('Bluebonnet'); await page.waitForTimeout(1200);
await page.getByRole('option').first().click(); await page.waitForTimeout(600);
await f('Origin city').fill('Fort Worth');
await s.pick(f('Origin state'), 'TX');
await f('Destination city').fill('Oklahoma City');
await s.pick(f('Destination state'), 'OK');
await f('Pickup date').fill('2026-12-28');
await f('Delivery date').fill('2026-12-29');
await f('Facility name', 0).fill('Trinity Foods DC');
await f('Address', 0).fill('5100 Blue Mound Rd, Fort Worth, TX 76106');
await f('Facility name', 1).fill('Redbud Grocery Warehouse');
await f('Address', 1).fill('2900 S Council Rd, Oklahoma City, OK 73128');
const dt = dlg.locator('input[type="datetime-local"]');
console.log('datetime inputs', await dt.count());
if (await dt.count() >= 4) { await dt.nth(0).fill('2026-12-28T08:00'); await dt.nth(1).fill('2026-12-28T12:00'); await dt.nth(2).fill('2026-12-29T07:00'); await dt.nth(3).fill('2026-12-29T11:00'); }
await f('Total rate ($)').fill('620');
await f('Loaded miles').fill('205');
await f('Deadhead miles').fill('32');
await s.pick(f('Equipment'), 'Dry Van');
await f('Commodity').fill('Packaged food'); await f('Commodity').evaluate((e) => e.blur()); await dlg.getByText('New load', { exact: true }).first().click(); await page.waitForTimeout(150);
if (!(await dlg.isVisible())) throw new Error('form closed by Escape');
await f('Weight (lbs)').fill('38000');
await f('Detention rate ($/hr)').fill('50'); await f('Detention rate ($/hr)').evaluate((e) => e.blur()); await dlg.getByText('New load', { exact: true }).first().click(); await page.waitForTimeout(150);
await f('Free time before detention').fill('2');
await f('Fuel price ($/gal)').fill('3.65');
await f('Truck MPG').fill('6.5'); await f('Truck MPG').evaluate((e) => e.blur()); await dlg.getByText('New load', { exact: true }).first().click(); await page.waitForTimeout(150);
await f('Other costs ($)').fill('25');
await f('Dispatch fee (%)').fill('8'); await f('Dispatch fee (%)').evaluate((e) => e.blur()); await dlg.getByText('New load', { exact: true }).first().click(); await page.waitForTimeout(150);
await f('Notes').fill('Driver must check in at the guard shack. Lumper paid by the broker.');
await page.mouse.move(5, 5); await page.waitForTimeout(1500);
await page.setViewportSize({ width: 1280, height: 2300 }); await page.waitForTimeout(800);
console.log('FORM SIDE:', (await dlg.innerText()).split('Notes').pop().replace(/\n+/g, ' | ').slice(0, 1500));
const db = await s.box(dlg);
const rateB = await s.box(f('Total rate ($)'));
const cut = rateB.y - 58;
await s.snap('07-new-load-basics', { clip: { x: db.x, y: db.y, w: db.w, h: cut - db.y }, pad: 0, marks: [
  [1, [btn('Import rate con', dlg), btn('From template', dlg)]],
  [2, [f('Reference #'), f('Broker')]],
  [3, cp],
  [4, [f('Origin city'), f('Destination state')]],
  [5, [f('Pickup date'), f('Delivery date')]],
  [6, [f('Facility name', 0), dt.nth(1)]],
  [7, [f('Facility name', 1), dt.nth(3)]],
] });
const notesB = await s.box(f('Notes'));
const formW = (await s.box(f('Notes'))).x + notesB.w + 20 - db.x;
await s.snap('08-new-load-money', { clip: { x: db.x, y: cut, w: formW, h: notesB.y + notesB.h + 16 - cut }, pad: 0, marks: [
  [1, [f('Total rate ($)'), f('Loaded miles')]],
  [2, f('Deadhead miles')],
  [3, f('Equipment')],
  [4, [f('Commodity'), f('Weight (lbs)')]],
  [5, [f('Detention hours'), f('Detention rate ($/hr)')]],
  [6, f('Free time before detention')],
  [7, f('Fuel price ($/gal)')],
  [8, [f('Truck MPG'), f('Other costs ($)')]],
  [9, f('Dispatch fee (%)')],
  [10, f('Notes')],
] });
const side = dlg.getByText('Load check', { exact: true }).locator('xpath=ancestor::*[contains(@class,"border")][1]');
const eta = dlg.getByText('Legal ETA', { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"border")][1]');
const eco = dlg.getByText('Load economics', { exact: true }).locator('xpath=ancestor::*[contains(@class,"border")][1]');
await s.snap('09-load-check-eta-economics', { clip: await union(side, eta, eco), pad: 12, maxw: 620, marks: [
  [1, side],
  [2, eta],
  [3, eco],
] });
const foot = btn('Save load', dlg);
await s.snap('10-save-the-load', { clip: await union(btn('Save as template', dlg), foot), pad: 22, marks: [
  [1, btn('Save as template', dlg)],
  [2, btn('Cancel', dlg)],
  [3, foot],
] });
await btn('Cancel', dlg).click(); await page.waitForTimeout(600);
const leave = page.getByRole('button', { name: /Discard|Leave|Close anyway/ });
if (await leave.count()) await leave.first().click();
await page.setViewportSize({ width: 1280, height: 1100 }); await page.waitForTimeout(300);

// load detail
await s.go('/app/loads?q=LSF-2290', { wait: 1800 });
await hideFloat();
await tr('LSF-2290').locator('td').first().click();
await dlg.waitFor(); await page.waitForTimeout(2000);
console.log('DETAIL:', (await dlg.innerText()).replace(/\n+/g, ' | ').slice(0, 1800));
const dtab = (n) => dlg.getByRole('tab', { name: new RegExp(`^${n}`) }).first();
const ddb = await s.box(dlg); const cons = await s.box(btn('Consolidate', dlg));
await s.snap('11-load-detail', { clip: { x: ddb.x, y: ddb.y, w: ddb.w, h: cons.y + cons.h + 34 - ddb.y }, pad: 0, marks: [
  [1, [dtab('Overview'), dtab('Timeline')]],
  [2, dlg.getByLabel('Load status')],
  [3, [btn('Edit load', dlg), btn('Text carrier', dlg)]],
  [4, btn('Consolidate', dlg)],
  [5, dlg.getByText('Load check', { exact: true }).locator('xpath=ancestor::*[contains(@class,"border")][1]')],
] });
await dtab('Timeline').click(); await page.waitForTimeout(1200);
await s.snap('12-timeline', { clip: dlg, marks: [
  [1, dtab('Timeline')],
  [2, dlg.getByText('Check call', { exact: true }).first().locator('xpath=..')],
  [3, dlg.getByText('Driver', { exact: true }).first()],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(500);

// lane history
await s.go('/app/loads', { wait: 1500 });
await hideFloat();
await tab('Lane history').click(); await page.waitForTimeout(1800);
const lt = main.locator('table').first();
const ltb = await s.box(lt); const tabsB = await s.box(tab('Lane history'));
await s.snap('13-lane-history', { clip: { x: ltb.x - 20, y: tabsB.y - 10, w: ltb.w + 40, h: Math.min(ltb.y + ltb.h + 70, 1050) - tabsB.y + 10 }, pad: 0, marks: [
  [1, tab('Lane history')],
  [2, lt.locator('tbody tr').first()],
  [3, main.getByText('Lane history is computed only from loads', { exact: false })],
] });
await s.close();
