import { open } from '../lib.mjs';
import { MAILBOX, row, dialog, field, openCustomer, apiCall, hideDock } from './_salesb.mjs';
// Before this script, the scratch seed (seed-fit.mjs, demo copy only) writes the booked load NL-4130 that breaks
// Red River's rules and clears its acknowledgement.
const port = Number(process.argv[2]);
const s = await open({ port, out: process.argv[3], fixtures: MAILBOX });
const { page } = s;
const wait = (ms) => page.waitForTimeout(ms);
// No outside lookups from the demo server: place search, road miles and the diesel price are not asked.
await page.route(/\/api\/market\/(geocode|route|diesel)/, (route) => route.abort());
// Saving in the form must not start a route lookup on the server either: the save is answered here with the copy of
// the same load that the seed wrote.
await openCustomer(s);
const list = await apiCall(page, 'GET', '/api/loads?q=NL-4130&pageSize=5');
const saved = (list.items || []).find((l) => l.referenceNumber === 'NL-4130');
if (!saved) throw new Error('run seed-fit.mjs first');
const detail = await apiCall(page, 'GET', `/api/loads/${saved.id}`);
await page.route('**/api/loads', (route) => (route.request().method() === 'POST'
  ? route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ load: detail.load }) }) : route.fallback()));

// New load from the customer page: carrier and fee are filled in
await page.setViewportSize({ width: 1280, height: 1500 }); await wait(300);
await page.locator('main').getByRole('button', { name: 'Add load' }).first().click();
const d = dialog(page, 'New load');
await d.waitFor(); await wait(1200);
const check = d.getByRole('region', { name: 'Load check' }).or(d.locator('section[aria-label="Load check"]')).first();
const aside = check.locator('xpath=ancestor::aside[1]');
const db0 = await s.box(d); const ob = await s.box(field(d, 'Origin city'));
await s.snap('01-new-load', { clip: { x: db0.x, y: db0.y, w: db0.w, h: ob.y - db0.y + 4 }, marks: [
  [1, field(d, 'Assigned carrier')],
  [2, check.locator('xpath=..')],
] });

const fill = async (label, v) => { const i = field(d, label).locator('input').first(); await i.fill(String(v)); await page.keyboard.press('Escape').catch(() => {}); };
const type = async (label, v) => { await field(d, label).locator('input').first().fill(String(v)); };
await type('Reference #', 'NL-4130');
await type('Origin city', 'Shreveport');
await s.pick(field(d, 'Origin state').getByRole('combobox'), 'LA');
await type('Destination city', 'Newark');
await s.pick(field(d, 'Destination state').getByRole('combobox'), 'NJ');
await type('Pickup date', '2026-12-31');
await type('Delivery date', '2027-01-02');
await type('Total rate ($)', '2400');
await type('Loaded miles', '1400');
await type('Deadhead miles', '150');
await s.pick(field(d, 'Equipment').getByRole('combobox'), 'Dry Van');
await type('Weight (lbs)', '45500');
void fill;
await d.getByText('New load').first().click().catch(() => {});
await wait(1200);
await check.getByText('Warnings never block booking.').waitFor();
const rateRow = field(d, 'Total rate ($)').locator('xpath=..');
await s.snap('02-load-fields', { clip: d, marks: [
  [1, [field(d, 'Origin state'), field(d, 'Destination state')]],
  [2, [field(d, 'Pickup date'), field(d, 'Delivery date')]],
  [3, [field(d, 'Total rate ($)'), field(d, 'Loaded miles')]],
  [4, field(d, 'Deadhead miles')],
  [5, [field(d, 'Equipment'), field(d, 'Weight (lbs)')]],
  [6, check.locator('xpath=..')],
] });
void rateRow; void aside;
const box = check.locator('xpath=..');
await s.snap('03-load-check', { clip: box, pad: 22, marks: [
  [1, check.locator('div.flex-wrap').first()],
  [2, check.locator('ul').first()],
  [3, check.getByText('Warnings never block booking.')],
  [4, check.locator('dl').first()],
  [5, check.getByText('Your lane history (90 days)').locator('xpath=..')],
] });

// Save: the toast that says the warnings were saved
await d.getByRole('button', { name: 'Save load' }).click();
const toast = page.getByText(/carrier-rules warnings? saved with the load/).first();
await toast.waitFor(); await wait(350);
const tb = await s.box(toast.locator('xpath=ancestor::*[@role="status" or @role="alert" or contains(@class,"shadow")][1]'));
await s.snap('04-saved-toast', { clip: { x: tb.x - 40, y: tb.y - 90, w: tb.w + 80, h: tb.h + 130 }, marks: [
  [1, toast],
] });
await wait(5000);

// The Loads list: the amber flag next to the lane
await page.setViewportSize({ width: 1500, height: 900 });
await s.go('/app/loads');
await hideDock(page);
const lr = row(page, 'NL-4130');
await lr.waitFor();
const flag = lr.locator('span[title]', { has: page.locator('svg') }).first();
const mb = await s.box(page.locator('main')); const lb = await s.box(lr); const hb = await s.box(page.locator('table').last().locator('thead'));
await s.snap('05-loads-list', { clip: { x: mb.x, y: hb.y - 8, w: mb.w, h: Math.max(lb.y + lb.h + 70 - hb.y, 220) }, marks: [
  [1, flag],
  [2, lr.locator('td').first()],
] });

// The saved load: badge and the Acknowledge button
await page.setViewportSize({ width: 1280, height: 1300 });
await lr.locator('td').first().click(); await wait(1200);
const ld = page.getByRole('dialog').last();
const ack = ld.getByRole('button', { name: /^Acknowledge \d+ saved warning/ });
await ack.waitFor();
const chk2 = ld.locator('section[aria-label="Load check"]').first();
const ldb = await s.box(ld); const cb = await s.box(chk2.locator('xpath=..'));
await s.snap('06-saved-load', { clip: { x: ldb.x, y: ldb.y, w: ldb.w, h: cb.y + cb.h + 24 - ldb.y }, marks: [
  [1, ld.getByText(/^\d+ rule warnings?$/)],
  [2, chk2.locator('ul').first()],
  [3, ack],
] });
await ack.click();
await page.getByText('Warnings acknowledged').first().waitFor(); await wait(4500);
const line = ld.getByText(/^Saved warnings acknowledged by/);
await line.waitFor();
const cb2 = await s.box(chk2.locator('xpath=..'));
await s.snap('07-acknowledged', { clip: { x: ldb.x, y: ldb.y, w: ldb.w, h: cb2.y + cb2.h + 24 - ldb.y }, marks: [
  [1, ld.getByText(/rule warnings? · acknowledged/)],
  [2, line],
] });
await s.close();
