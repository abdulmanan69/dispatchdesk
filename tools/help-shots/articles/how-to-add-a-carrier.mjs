// Help article: How to add a carrier by hand. Demo data: _leadsB-seed.mjs. Nothing is saved: the last step shows the
// duplicate warning, which the server answers before it creates anything.
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' }).catch(() => {});
const main = page.locator('main');
await s.go('/app/carriers');
await s.snap('01-add-carrier-button', { clip: { x: 282, y: 60, w: 838, h: 330 }, pad: 0, marks: [
  [1, main.getByRole('button', { name: 'Add carrier', exact: true })],
] });

await main.getByRole('button', { name: 'Add carrier', exact: true }).click();
await page.setViewportSize({ width: 1120, height: 1500 });
const dlg = page.getByRole('dialog', { name: 'Add carrier' });
await dlg.waitFor();
const f = (label) => dlg.locator('label').filter({ hasText: new RegExp('^' + label.replace(/[()]/g, '\\$&') + '( \\*)?$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
const inp = (label) => f(label).locator('input, textarea');
await inp('Company name').fill('Brazos Bend Freight LLC');
await inp('Phone').fill('(979) 555-0188');
await inp('USDOT number').fill('5903377');
await inp('MC number').fill('MC-2139051');
await inp('Email').fill('tessa@brazosbend.test');
await inp('Street address').fill('214 Harvey Mitchell Pkwy');
await inp('City').fill('College Station');
await s.pick(f('State').getByRole('combobox'), 'TX');
await inp('ZIP').fill('77840');
await inp('Fleet size (power units)').fill('2');
await inp('Drivers').fill('2');
await s.pick(f('Authority status').getByRole('combobox'), 'Active');
await s.pick(f('Priority').getByRole('combobox'), 'High');
await dlg.getByLabel('Dry Van').check();
await dlg.getByLabel('Reefer').check();
await inp('Contact name').fill('Tessa Nguyen');
await inp('First note').fill('Met at the Houston truck show. Two reefers, wants Texas to Georgia lanes.');
await page.waitForTimeout(300);
await s.snap('02-carrier-form', { clip: dlg, marks: [
  [1, f('Company name')],
  [2, [f('DBA name'), f('MC number')]],
  [3, [f('Email'), f('ZIP')]],
  [4, [f('Fleet size (power units)'), f('Authority date')]],
  [5, [f('Priority'), f('Pipeline stage')]],
  [6, dlg.locator('fieldset')],
  [7, [f('Contact name'), f('First note')]],
  [8, dlg.getByRole('button', { name: 'Add carrier' })],
] });

// duplicate warning: the same phone as a carrier already in the list (the server refuses before creating anything)
await inp('USDOT number').fill('');
await inp('MC number').fill('');
await inp('Phone').fill('(979) 555-0163');
await dlg.getByRole('button', { name: 'Add carrier' }).click();
await dlg.getByRole('alert').waitFor();
await page.waitForTimeout(300);
const box = await dlg.boundingBox();
await s.snap('03-duplicate-warning', { clip: { x: box.x, y: box.y, w: box.width, h: 420 }, marks: [
  [1, dlg.getByRole('alert').getByRole('button', { name: 'MESQUITE FLATS TRANSPORT LLC' })],
  [2, dlg.getByRole('button', { name: 'Add anyway (same phone only)' })],
] });
await s.close();
