// Screenshots for /help/how-to-set-up-dedicated-lanes-and-load-templates. Demo workspace maya.11.
// Run _dispatchA-prep.mjs on the copy first: it removes the template, the lane and the planned loads this script makes.
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1280, height: 1100 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const main = page.locator('main');
const dlg = page.getByRole('dialog');
const tr = (t) => main.locator('tbody tr', { hasText: t }).first();
const tab = (n) => main.getByRole('tab', { name: new RegExp(`^${n}`) }).or(main.getByRole('button', { name: new RegExp(`^${n}$`) })).first();
const union = async (...ls) => { const bs = []; for (const l of ls) { const b = await s.box(l); if (!b) throw new Error('union: missing box'); bs.push(b); } const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y)); return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y }; };

// 1. save a load as a template
await s.go('/app/loads?q=LSF-3507', { wait: 1800 });
await hideFloat();
await tr('LSF-3507').getByRole('button', { name: 'Edit load' }).click();
await dlg.first().waitFor(); await page.waitForTimeout(1500);
await page.setViewportSize({ width: 1280, height: 2300 }); await page.waitForTimeout(600);
const form = dlg.first();
const sat = form.getByRole('button', { name: 'Save as template' });
const sv = form.getByRole('button', { name: 'Save changes' });
const fb0 = await s.box(form); const satb = await s.box(sat);
await s.snap('01-save-as-template-button', { clip: { x: fb0.x, y: satb.y - 120, w: fb0.w, h: satb.h + 150 }, pad: 0, marks: [
  [1, sat],
] });
await sat.click(); await page.waitForTimeout(700);
const m1 = dlg.last();
await m1.getByLabel('Template name', { exact: false }).fill('Dallas to Amarillo, packaged goods');
await page.mouse.move(5, 5); await page.waitForTimeout(300);
await s.snap('02-name-the-template', { clip: m1, pad: 24, marks: [
  [1, m1.getByLabel('Template name', { exact: false })],
  [2, m1.getByRole('button', { name: 'Save template' })],
] });
await m1.getByRole('button', { name: 'Save template' }).click();
const t1 = page.getByText('Template "Dallas to Amarillo, packaged goods" saved', { exact: false });
await t1.waitFor(); await page.waitForTimeout(300);
console.log('TOAST:', await s.card(t1).or(t1).first().innerText().catch(() => ''));
await form.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(800);

// 2. new load from the template
await page.setViewportSize({ width: 1280, height: 1100 }); await page.waitForTimeout(300);
await s.go('/app/loads', { wait: 1500 });
await hideFloat();
await main.getByRole('button', { name: 'New load' }).click(); await dlg.first().waitFor(); await page.waitForTimeout(1000);
const ft = dlg.first().getByRole('button', { name: 'From template' });
await ft.click(); await page.waitForTimeout(700);
const m2 = dlg.last();
console.log('FROM:', (await m2.innerText()).replace(/\n+/g, ' | '));
await m2.getByLabel('Pickup date', { exact: false }).fill('2026-12-30');
await page.mouse.move(5, 5); await page.waitForTimeout(300);
await s.snap('03-from-template', { clip: await union(m2, ft), pad: 20, marks: [
  [1, ft],
  [2, m2.getByLabel('Template', { exact: true })],
  [3, m2.getByLabel('Pickup date', { exact: false })],
  [4, m2.getByRole('button', { name: 'Use template' })],
] });
await m2.getByRole('button', { name: 'Use template' }).click(); await page.waitForTimeout(1500);
await page.setViewportSize({ width: 1280, height: 2300 }); await page.waitForTimeout(600);
const f = (l, n = 0) => dlg.first().getByLabel(l, { exact: false }).nth(n);
const dt = dlg.first().locator('input[type="datetime-local"]');
const dbx = await s.box(dlg.first()); const rate = await s.box(f('Total rate ($)'));
await s.snap('04-filled-from-template', { clip: { x: dbx.x, y: dbx.y, w: dbx.w, h: rate.y + rate.h + 30 - dbx.y }, pad: 0, marks: [
  [1, [f('Origin city'), f('Destination state')]],
  [2, [f('Pickup date'), f('Delivery date')]],
  [3, f('Broker')],
  [4, dlg.first().getByPlaceholder('Search carriers by name, MC or DOT')],
  [5, [f('Total rate ($)'), f('Loaded miles')]],
] });
await dlg.first().getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(600);
const leave = page.getByRole('button', { name: /^Discard|Leave|Close anyway/ });
if (await leave.count()) await leave.first().click();

// 3. a dedicated lane
await page.setViewportSize({ width: 1280, height: 1100 }); await page.waitForTimeout(300);
await s.go('/app/loads', { wait: 1500 });
await hideFloat();
await tab('Dedicated lanes').click(); await page.waitForTimeout(1500);
await main.getByRole('button', { name: 'New dedicated lane' }).first().click(); await dlg.first().waitFor(); await page.waitForTimeout(800);
await page.setViewportSize({ width: 1280, height: 1700 }); await page.waitForTimeout(500);
const e = dlg.first();
const g = (l) => e.getByLabel(l, { exact: false }).first();
await g('Name').fill('Trinity Foods, Fort Worth to Oklahoma City');
await g('Origin city').fill('Fort Worth'); await s.pick(g('Origin state'), 'TX');
await g('Destination city').fill('Oklahoma City'); await s.pick(g('Destination state'), 'OK');
await g('Pickup facility').fill('Trinity Foods DC');
await g('Delivery facility').fill('Redbud Grocery Warehouse');
await g('Rate ($)').fill('620'); await g('Loaded miles').fill('205');
await s.pick(g('Equipment'), 'Dry Van');
await g('Commodity').fill('Packaged food'); await g('Weight (lbs)').fill('38000');
await s.pick(g('Broker'), 'Lone Star Freight Brokerage');
const cp = e.getByPlaceholder('Search carriers by name, MC or DOT');
await cp.fill('Iron Mesa'); await page.waitForTimeout(1200);
await page.getByRole('option').first().click(); await page.waitForTimeout(500);
console.log('LANE FORM:', (await e.innerText()).replace(/\n+/g, ' | ').slice(-900));
const days = e.getByRole('group', { name: 'Pickup days' });
for (const [d, want] of [['Monday', true], ['Tuesday', false], ['Wednesday', true], ['Thursday', false], ['Friday', true]]) {
  const b = days.getByRole('button', { name: d }); if (((await b.getAttribute('aria-pressed')) === 'true') !== want) await b.click();
}
await g('Pickup time').fill('08:00'); await g('Pickup until').fill('12:00');
await g('Delivery time').fill('07:00'); await g('Delivery until').fill('11:00');
await g('Transit days').fill('1'); await g('Create loads ahead (days)').fill('7');
await g('Notes').fill('Drop trailer at door 14. Lumper paid by the broker.');
await page.mouse.move(5, 5); await page.waitForTimeout(400);
const eb = await s.box(e); const db = await s.box(days);
const cut = db.y - 70;
await s.snap('05-new-dedicated-lane', { clip: { x: eb.x, y: eb.y, w: eb.w, h: cut - eb.y }, pad: 0, marks: [
  [1, g('Name')],
  [2, [g('Origin city'), g('Destination state')]],
  [3, [g('Pickup facility'), g('Delivery facility')]],
  [4, [g('Rate ($)'), g('Equipment')]],
  [5, [g('Commodity'), g('Weight (lbs)')]],
  [6, g('Broker')],
  [7, cp],
] });
const add = e.getByRole('button', { name: 'Add lane' });
const ab = await s.box(add);
await s.snap('06-weekly-schedule', { clip: { x: eb.x, y: cut, w: eb.w, h: ab.y + ab.h + 22 - cut }, pad: 0, marks: [
  [1, days],
  [2, [g('Pickup time'), g('Pickup until')]],
  [3, [g('Delivery time'), g('Delivery until')]],
  [4, g('Transit days')],
  [5, g('Create loads ahead (days)')],
  [6, e.getByRole('switch')],
  [7, add],
] });
await add.click();
const t2 = page.getByText('Dedicated lane added', { exact: false });
await t2.waitFor(); console.log('TOAST2:', await t2.innerText());
await page.waitForTimeout(600);
await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(500);
const card = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Dedicated lanes and templates', exact: true }) }).first();
const row = tr('Trinity Foods');
console.log('LIST:', (await card.innerText()).replace(/\n+/g, ' | '));
const tb = await s.box(tab('Dedicated lanes')); const cb = await s.box(card); const toastB = await s.box(s.card(t2).or(t2).first());
await s.snap('07-dedicated-lanes-list', { clip: { x: cb.x - 10, y: tb.y - 12, w: cb.w + 20, h: Math.max(cb.y + cb.h, toastB.y + toastB.h) + 16 - (tb.y - 12) }, pad: 0, marks: [
  [1, tab('Dedicated lanes')],
  [2, card.getByRole('button', { name: 'New dedicated lane' })],
  [3, [row.locator('td').nth(2), row.locator('td').nth(3)]],
  [4, row.getByRole('switch')],
  [5, [row.getByRole('button', { name: /^Edit / }), row.getByRole('button', { name: /^Delete / })]],
  [6, s.card(t2).or(t2).first()],
] });
await page.waitForTimeout(5000);

// 4. the planned loads it created
await tab('Loads').click(); await page.waitForTimeout(1200);
await main.getByPlaceholder('Search ref, city, commodity').fill('Oklahoma City'); await page.keyboard.press('Enter'); await page.waitForTimeout(1800);
const table = main.locator('table').first();
console.log('LOADS:', (await table.innerText()).replace(/\n+/g, ' | ').slice(0, 700));
await page.setViewportSize({ width: 1440, height: 1100 }); await page.waitForTimeout(500);
const r1 = main.locator('tbody tr').first();
await s.snap('08-planned-loads', { clip: await union(main.getByPlaceholder('Search ref, city, commodity'), table), pad: 14, marks: [
  [1, r1.locator('td').nth(1)],
  [2, r1.getByLabel('Load status')],
] });
await s.close();
