// Screenshots for /help/how-to-track-detention-and-tonu. Demo workspace maya.11.
// Run _dispatchA-prep.mjs on the copy right before this script: stop times are relative to now, and the script
// records a TONU on load PLG-4502 (the prep script resets it). No email is sent.
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1280, height: 1700 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const main = page.locator('main');
const dlg = page.getByRole('dialog');
const tr = (t) => main.locator('tbody tr', { hasText: t }).first();
const dtab = (n) => dlg.first().getByRole('tab', { name: new RegExp(`^${n}`) }).first();
const sect = (t) => dlg.first().locator('section').filter({ has: page.getByRole('heading', { name: t, exact: true }) }).first();
const openLoad = async (ref) => {
  await s.go(`/app/loads?q=${ref}`, { wait: 1800 });
  await hideFloat();
  await tr(ref).locator('td').first().click();
  await dlg.first().waitFor(); await page.waitForTimeout(1500);
  await dtab('Stops & detention').click(); await page.waitForTimeout(1800);
};

await openLoad('PLG-4471');
const d = dlg.first();
console.log('STOPS:', (await d.innerText()).replace(/\n+/g, ' | ').slice(0, 2200));
const det = sect('Detention');
const pickup = d.getByText('On detention').last().locator('xpath=ancestor::*[contains(@class,"border")][1]');
const delivery = d.getByText('Not arrived').locator('xpath=ancestor::*[contains(@class,"border")][1]');
const db = await s.box(d); const delb = await s.box(delivery);
await s.snap('01-stops-and-detention', { clip: { x: db.x, y: db.y, w: db.w, h: delb.y + delb.h + 24 - db.y }, pad: 0, marks: [
  [1, dtab('Stops & detention')],
  [2, pickup.getByText('On detention')],
  [3, pickup.getByRole('button', { name: 'Departed now' })],
  [4, delivery.getByRole('button', { name: 'Arrived now' })],
  [5, pickup.getByRole('button', { name: 'Enter a time' })],
] });

await delivery.getByRole('button', { name: 'Enter a time' }).click(); await page.waitForTimeout(500);
const delivery2 = d.getByText('Not arrived').locator('xpath=ancestor::*[contains(@class,"border")][1]');
const d2b = await s.box(delivery2); const stb = await s.box(delivery2.getByRole('button', { name: 'Save time' }));
await s.snap('02-enter-a-time', { clip: { x: d2b.x, y: d2b.y, w: Math.max(d2b.w, stb.x + stb.w + 14 - d2b.x), h: d2b.h }, pad: 16, marks: [
  [1, [delivery2.getByRole('button', { name: 'Arrived', exact: true }), delivery2.getByRole('button', { name: 'Departed', exact: true })]],
  [2, delivery2.getByLabel('Time (your time)')],
  [3, delivery2.getByRole('button', { name: 'Save time' })],
] });
await delivery2.getByRole('button', { name: 'Enter a time' }).click(); await page.waitForTimeout(300);

const notice = det.getByRole('button', { name: 'Detention notice for pickup' });
const put = det.getByRole('button', { name: /^Put .* h on the load$/ });
await s.snap('03-detention-card', { clip: det, pad: 16, marks: [
  [1, det.getByText('Recorded so far', { exact: false }).first()],
  [2, notice],
  [3, put],
] });

// the drafted notice (not sent)
await notice.click(); await page.waitForTimeout(2500);
const comp = dlg.last();
console.log('NOTICE:', (await comp.innerText()).replace(/\n+/g, ' | ').slice(0, 1500));
await s.snap('04-detention-notice', { clip: comp, pad: 16, marks: [
  [1, comp.getByLabel('To', { exact: false }).first()],
  [2, comp.getByLabel('Subject', { exact: false }).first()],
  [3, comp.getByRole('button', { name: /^Send/ }).first()],
] });
await comp.getByRole('button', { name: /Cancel|Close|Discard/ }).first().click(); await page.waitForTimeout(600);
const leave = page.getByRole('button', { name: /^Discard|Leave|Close anyway/ });
if (await leave.count()) await leave.first().click();

// TONU on a booked load
await openLoad('PLG-4502');
const d2 = dlg.first();
const tonu = d2.locator('section').filter({ has: page.getByRole('heading', { name: 'Truck ordered, not used (TONU)', exact: true }) }).first();
await tonu.scrollIntoViewIfNeeded();
await tonu.getByLabel('TONU amount ($)').fill('150');
await tonu.getByLabel('Evidence note').fill('Grant at Peachtree canceled by phone at 3:40 PM, after the truck was dispatched from Macon. He agreed to the $150 TONU on the rate con.');
await page.mouse.move(5, 5); await page.waitForTimeout(300);
await s.snap('05-record-tonu', { clip: tonu, pad: 16, marks: [
  [1, tonu.getByLabel('TONU amount ($)')],
  [2, tonu.getByLabel('Evidence note')],
  [3, tonu.getByRole('button', { name: 'Record TONU' })],
] });
await tonu.getByRole('button', { name: 'Record TONU' }).click(); await page.waitForTimeout(700);
const conf = dlg.last();
console.log('CONFIRM:', (await conf.innerText()).replace(/\n+/g, ' | '));
await s.snap('06-confirm-tonu', { clip: conf, pad: 30, marks: [
  [1, conf.getByRole('button').last()],
] });
await conf.getByRole('button').last().click();
await page.getByText('TONU recorded and the load canceled').waitFor(); await page.waitForTimeout(5500);
const tonu2 = dlg.first().locator('section').filter({ has: page.getByRole('heading', { name: 'Truck ordered, not used (TONU)', exact: true }) }).first();
console.log('AFTER:', (await tonu2.innerText()).replace(/\n+/g, ' | '));
await s.snap('07-tonu-recorded', { clip: tonu2, pad: 16, marks: [
  [1, tonu2.getByText('TONU recorded:', { exact: false })],
] });
await dtab('Invoices').click(); await page.waitForTimeout(1500);
console.log('INVOICES TAB:', (await dlg.first().innerText()).replace(/\n+/g, ' | ').slice(0, 900));
const d3 = dlg.first();
await s.snap('08-bill-the-tonu', { clip: d3, marks: [
  [1, d3.getByText('Canceled', { exact: true }).first()],
  [2, dtab('Invoices')],
  [3, d3.getByRole('button', { name: 'Invoice the broker' })],
] });
await s.close();
