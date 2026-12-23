// Screenshots for /help/how-to-use-brokers. Demo workspace maya.11 (run _dispatchA-prep.mjs on the copy first).
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1280, height: 860 } });
const { page } = s;
const nav = (n) => page.locator('aside a, nav a').filter({ hasText: new RegExp(`^\\s*${n}\\s*\\d*\\s*$`) }).first();
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const union = async (...ls) => { const bs = []; for (const l of ls) bs.push(await s.box(l)); const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y)); return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y }; };
const card = (t) => page.locator('main section').filter({ has: page.getByRole('heading', { name: t, exact: true }) }).first();
const dlg = page.getByRole('dialog');
const tr = (t) => page.locator('tbody tr', { hasText: t }).first();

await s.go('/app/brokers', { wait: 1500 });
await hideFloat();
await nav('Brokers').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await s.snap('01-brokers-page', { marks: [
  [1, nav('Brokers')],
  [2, page.getByRole('button', { name: 'Add broker' }).or(page.getByRole('link', { name: 'Add broker' })).first()],
  [3, page.getByRole('button', { name: 'Post a truck to brokers' }).or(page.getByRole('link', { name: 'Post a truck to brokers' })).first()],
  [4, page.getByLabel('Search brokers')],
  [5, [page.getByLabel('State'), page.getByLabel('Sort')]],
] });

await page.setViewportSize({ width: 1280, height: 1200 }); await page.waitForTimeout(400);
const table = page.locator('table').first();
const head = (t) => page.locator('thead th', { hasText: t }).first();
await s.snap('02-broker-table', { clip: table, pad: 10, marks: [
  [1, tr('Lone Star').locator('td').nth(0)],
  [2, [tr('Bayou Cargo').locator('td').nth(1), tr('Peachtree').locator('td').nth(1)]],
  [3, [tr('Bayou Cargo').locator('td').nth(3), tr('Peachtree').locator('td').nth(3)]],
  [4, [tr('Bayou Cargo').locator('td').nth(4), tr('Peachtree').locator('td').nth(4)]],
  [5, [head('Loads'), head('Last load')]],
] });

// Add broker form (filled, not saved)
await page.getByRole('button', { name: 'Add broker' }).first().click();
await dlg.waitFor(); await page.waitForTimeout(400);
const f = (l) => dlg.getByLabel(l, { exact: false }).first();
await f('Company name').fill('Prairie Wind Logistics');
await f('Contact person').fill('Dana Whitfield');
await f('Email').fill('dana@prairiewind.test');
await f('Phone').fill('(316) 555-0134');
await f('MC number').fill('2120561');
await f('USDOT number').fill('5830127');
await f('Address').fill('2200 Grain Elevator Rd');
await f('City').fill('Wichita');
await s.pick(f('State'), 'KS');
await f('ZIP').fill('67202');
await f('Payment terms').fill('Net 30'); await page.keyboard.press('Escape').catch(() => {});
await f('Days to pay').fill('30');
await f('Credit rating').fill('B+');
await f('Credit limit').fill('15000');
await f('Notes').fill('Books Kansas and Oklahoma van freight. Wants the signed rate con back by email.');
await page.mouse.move(5, 5); await page.waitForTimeout(300);
if (!(await dlg.isVisible())) throw new Error('form closed');
await page.setViewportSize({ width: 1280, height: 1100 }); await page.waitForTimeout(300);
await s.snap('03-add-broker', { clip: dlg, marks: [
  [1, f('Company name')],
  [2, [f('Contact person'), f('Email')]],
  [3, f('Phone')],
  [4, f('MC number')],
  [5, f('USDOT number')],
  [6, [f('Payment terms'), f('Days to pay')]],
  [7, [f('Credit rating'), f('Credit limit')]],
  [8, f('Notes')],
  [9, dlg.getByRole('button', { name: 'Add broker' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(300);
await page.setViewportSize({ width: 1120, height: 860 });

// broker page
await s.go('/app/brokers', { wait: 1200 });
await tr('Lone Star Freight Brokerage').click();
await page.getByRole('heading', { name: 'Payment history' }).waitFor(); await page.waitForTimeout(1200);
await hideFloat();
const btn = (n) => page.locator('main').getByRole('button', { name: n, exact: true }).or(page.locator('main').getByRole('link', { name: n, exact: true })).first();
const stat = (t) => s.card(page.locator('main').getByText(t, { exact: true }).first());
const top = await union(page.getByRole('heading', { name: 'Lone Star Freight Brokerage' }), btn('Delete'), stat('Loads'), stat('Open invoices'));
await s.snap('04-broker-page', { clip: top, pad: 16, marks: [
  [1, btn('Call')],
  [2, btn('Email')],
  [3, btn('Edit')],
  [4, btn('Delete')],
  [5, [stat('Loads'), stat('Open invoices')]],
] });

const fm = s.card(page.getByRole('button', { name: 'Check again' }));
await page.setViewportSize({ width: 1120, height: 2700 }); await page.waitForTimeout(500);
await fm.scrollIntoViewIfNeeded();
await s.snap('05-fmcsa-check', { clip: fm, marks: [
  [1, fm.getByText('No flags found')],
  [2, fm.getByRole('button', { name: 'Check again' })],
  [3, fm.getByRole('switch')],
  [4, fm.getByRole('button', { name: 'Mark do not use' })],
] });

const ct = card('Contact & terms'); const notes = card('Notes');
await ct.scrollIntoViewIfNeeded();
await s.snap('06-contact-terms-notes', { clip: await union(ct, notes), marks: [
  [1, [ct.getByText('Contact', { exact: true }), ct.getByText('4417 Caliche Yard Rd, Dallas, TX, 75212')]],
  [2, [ct.getByText('Days to pay (typed)'), ct.getByText('28 days from 8 paid invoices')]],
  [3, [ct.getByText('Credit rating'), ct.getByText('$25,000')]],
  [4, notes],
] });

const em = card('Emails');
await em.scrollIntoViewIfNeeded();
await s.snap('07-emails', { clip: em, marks: [
  [1, em.getByText('Truck available: Dallas, TX').first()],
  [2, em.getByText('Review', { exact: true })],
] });

const pay = card('Payment history');
await pay.scrollIntoViewIfNeeded();
const tile = (t) => pay.getByText(t, { exact: true }).locator('xpath=..');
await s.snap('08-payment-history', { clip: pay, marks: [
  [1, tile('Average days to pay')],
  [2, tile('Paid late')],
  [3, tile('Open balance')],
  [4, tile('Past due')],
  [5, pay.getByText('Late', { exact: true })],
] });

const neg = s.card(page.locator('main').getByRole('button', { name: 'Negotiate with AI' }));
await neg.scrollIntoViewIfNeeded();
await s.snap('09-rate-negotiations', { clip: neg, marks: [
  [1, neg.getByRole('button', { name: 'Negotiate with AI' })],
  [2, neg.getByText('Needs your review')],
] });

const lh = card('Load history');
await lh.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await page.setViewportSize({ width: 1000, height: 1500 }); await page.waitForTimeout(700);
await lh.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
const lb = await s.box(lh);
const r1 = lh.locator('tbody tr').first();
await s.snap('10-load-history', { clip: { x: lb.x, y: lb.y, w: lb.w, h: Math.min(lb.h, 520) }, marks: [
  [1, lh.getByRole('link', { name: 'Invoices' }).or(lh.getByRole('button', { name: 'Invoices' })).first()],
  [2, lh.getByRole('button', { name: 'Add load' }).or(lh.getByRole('link', { name: 'Add load' })).first()],
  [3, r1.getByRole('combobox').first()],
  [4, r1.getByRole('button').last()],
] });
await page.setViewportSize({ width: 1120, height: 860 }); await page.waitForTimeout(300);

// delete confirmation (not confirmed)
await page.evaluate(() => { document.querySelector('main').scrollTop = 0; window.scrollTo(0, 0); });
await btn('Delete').click();
await dlg.waitFor(); await page.waitForTimeout(400);
console.log('delete dialog:', (await dlg.innerText()).replace(/\n/g, ' | '));
await s.snap('11-delete-broker', { clip: dlg, pad: 30, marks: [
  [1, dlg.getByRole('button', { name: /^Delete/ })],
  [2, dlg.getByRole('button', { name: 'Cancel' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await s.close();
