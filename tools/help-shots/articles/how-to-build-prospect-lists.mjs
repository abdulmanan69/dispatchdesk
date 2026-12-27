import { start } from './_salesA.mjs';
const s = await start();
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const tab = (n) => page.getByRole('tab', { name: n }).or(page.getByRole('button', { name: n }));
const NAMES = ['DELTA PINE HAULERS LLC', 'PRAIRIE WIND LOGISTICS LLC', 'BAYOU STATE CARRIERS LLC', 'RIVERBEND REEFER LLC'];

// 1. New list
await s.go('/app/prospecting');
await tab('Prospect lists').click();
await wait(600);
await main.getByRole('button', { name: 'New list' }).click();
await wait(500);
await dlg.getByLabel('Name').fill('Reefer carriers');
await dlg.getByLabel('Description').fill('Reefer owner-operators to call this week');
await s.snap('01-new-list', { marks: [
  [1, main.getByRole('button', { name: 'New list' })],
  [2, dlg.getByLabel('Name')],
  [3, dlg.getByLabel('Description')],
  [4, dlg.getByRole('button', { name: 'Save' })],
] });
await dlg.getByRole('button', { name: 'Save' }).click();
await wait(5500);

// 2. Carrier list: select carriers and add them to the list
// The carrier list has many columns: a wider window keeps the Contact column readable.
await size(1440, 1500);
await s.go('/app/carriers');
await wait(800);
const boxes = [];
for (const n of NAMES) { const cb = page.locator("tbody tr").filter({ hasText: n }).getByRole("checkbox"); await cb.scrollIntoViewIfNeeded(); await cb.click(); boxes.push(cb); }
await wait(400);
const bulk = page.getByRole('region', { name: 'Bulk actions' });
await s.pick(bulk.getByRole('combobox', { name: 'Bulk action' }), 'Add to prospect list');
await wait(300);
await s.pick(bulk.getByRole('combobox', { name: 'List' }), /Reefer carriers/);
await wait(300);
await page.evaluate(() => window.scrollTo(0, 0));
await s.snap('02-add-from-carrier-list', { clip: main, marks: [
  [1, boxes],
  [2, bulk.getByRole('combobox', { name: 'Bulk action' })],
  [3, bulk.getByRole('combobox', { name: 'List' })],
  [4, bulk.getByRole('button', { name: 'Apply' })],
] });
await bulk.getByRole('button', { name: 'Apply' }).click();
await wait(1200);
console.log('toast:', await s.toast().innerText().catch(() => ''));
await wait(5000);

// 5 (taken here while on the carrier list). Call the selection in the Power dialer
for (const n of NAMES) { const cb = page.locator("tbody tr").filter({ hasText: n }).getByRole("checkbox"); if (!(await cb.isChecked())) await cb.click(); }
await wait(300);
await s.pick(bulk.getByRole('combobox', { name: 'Bulk action' }), 'Call in the power dialer');
await wait(400);
await page.evaluate(() => window.scrollTo(0, 0));
await size(1440, 860);
await s.snap('05-call-list', { clip: main, marks: [
  [1, bulk.getByRole('combobox', { name: 'Bulk action' })],
  [2, bulk.getByText(/Makes a call list of up to 200/)],
  [3, bulk.getByRole('button', { name: 'Open dialer' })],
] });

// 3. The list with its carriers
await size(1120, 860);
await s.go('/app/prospecting');
await tab('Prospect lists').click();
await wait(600);
await main.getByText('Reefer carriers').first().click();
await wait(800);
const add = main.getByRole('link', { name: 'Add from carrier list' }).or(main.getByRole('button', { name: 'Add from carrier list' }));
const d = s.card(add);
await s.snap('03-list', { clip: main, marks: [
  [1, main.locator('li').filter({ hasText: 'Reefer carriers' }).first()],
  [2, d.locator('li').first()],
  [3, d.locator('li').first().getByRole('button', { name: 'Remove from list' })],
  [4, add],
] });

// 4. Call the list in the Power dialer
await s.go('/app/dialer');
await wait(800);
await s.pick(page.getByRole('combobox', { name: 'Call list' }), /List: Reefer carriers/);
await wait(1200);
await s.snap('04-dialer', { clip: main, marks: [
  [1, page.getByRole('combobox', { name: 'Call list' })],
  [2, main.getByText('DELTA PINE HAULERS LLC').first()],
  [3, main.getByRole('button', { name: 'Start', exact: true })],
] });
await s.close();
