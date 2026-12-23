import fs from 'node:fs';
import path from 'node:path';
import { open } from '../lib.mjs';
import { MAILBOX, dialog, field, openCustomer, apiCall, hideDock } from './_salesb.mjs';
const port = Number(process.argv[2]);
const s = await open({ port, out: process.argv[3], fixtures: MAILBOX });
const { page } = s;
const wait = (ms) => page.waitForTimeout(ms);
// Nothing may be sent: the statement email request never leaves the browser.
await page.route('**/api/customers/*/statements/*/send', (route) => route.abort());
await openCustomer(s);
const custId = page.url().split('/').pop();
// Start clean so the script can run again: no portal link, and no payment from an earlier run of this script.
await apiCall(page, 'DELETE', `/api/customers/${custId}/portal`);
const weeks = (await apiCall(page, 'GET', `/api/customers/${custId}/statements?weeks=12`)).items;
const last = weeks.filter((w) => w.totals.loads > 0)[1] || weeks[1];
const st0 = await apiCall(page, 'GET', `/api/customers/${custId}/statements/${last.weekStart}`);
for (const p of st0.fees.payments) if (p.reference === 'ZL-88213') await apiCall(page, 'DELETE', `/api/customers/${custId}/fee-payments/${p.id}`);
await openCustomer(s);
await page.setViewportSize({ width: 1700, height: 1300 }); await wait(300);
await page.getByRole('tab', { name: 'Statements' }).click(); await wait(900);
await hideDock(page);
const card = s.card(page.getByText('Weekly statements', { exact: true }));
const rows = card.locator('tbody tr');
const r1 = rows.nth(1);
const main = page.locator('main'); const mb = await s.box(main); const tb = await s.box(page.getByRole('tablist').first()); const cb = await s.box(card);
await s.snap('01-statements-tab', { clip: { x: cb.x - 12, y: tb.y - 12, w: cb.w + 24, h: cb.y + cb.h + 12 - tb.y }, marks: [
  [1, page.getByRole('tab', { name: 'Statements' })],
  [2, card.getByText(/^Owes you/)],
  [3, card.getByText(/^Loads delivered Monday to Sunday/)],
  [4, r1.locator('td').first()],
  [5, r1.locator('td').nth(5)],
  [6, r1.locator('td').last().locator('span').first()],
] });

// View one week
await r1.getByRole('button', { name: 'View' }).click(); await wait(900);
const vd = page.getByRole('dialog').last();
await vd.locator('tbody tr').first().waitFor();
await s.snap('02-statement-view', { clip: vd, marks: [
  [1, vd.locator('tbody')],
  [2, vd.locator('dl').last()],
  [3, vd.getByRole('button', { name: 'Print' })],
  [4, vd.getByRole('button', { name: 'Email' })],
] });

// The printable statement, as the carrier gets it on paper or as a PDF (opened straight, like the Print button does).
const pp = await s.ctx.newPage();
await pp.setViewportSize({ width: 900, height: 1100 });
await pp.goto(`http://localhost:${port}/api/customers/${custId}/statements/${last.weekStart}/print`);
await pp.waitForTimeout(800);
const ph = await pp.evaluate(() => Math.min(document.documentElement.scrollHeight, 1300));
await pp.screenshot({ path: path.join(process.argv[3], '03-printable.png'), clip: { x: 0, y: 0, width: 900, height: ph }, animations: 'disabled' });
fs.writeFileSync(path.join(process.argv[3], '03-printable.json'), JSON.stringify({ dpr: 2, dim: 0, maxw: 1100, marks: [] }, null, 1));
console.log('snap 03-printable', ph);
await pp.close();

// Email the statement (not sent)
await vd.getByRole('button', { name: 'Email' }).click(); await wait(800);
const ed = dialog(page, 'Email the statement');
await ed.waitFor();
await s.snap('04-email-statement', { clip: ed, pad: 30, marks: [
  [1, field(ed, 'To')],
  [2, [field(ed, 'Subject'), field(ed, 'Message')]],
  [3, ed.locator('label', { hasText: /Include a/ })],
  [4, ed.getByRole('button', { name: 'Send' })],
] });
await ed.getByRole('button', { name: 'Cancel' }).click(); await wait(500);

// Fee payments for the same week (a part payment is already recorded)
await r1.getByRole('button', { name: 'Payment' }).click(); await wait(900);
const pd = page.getByRole('dialog').last();
await pd.getByText('Still owed').waitFor();
await s.pick(field(pd, 'Method').getByRole('combobox'), 'Zelle');
await field(pd, 'Reference').locator('input').fill('ZL-88213');
await wait(300);
await s.snap('05-fee-payments', { clip: pd, pad: 30, marks: [
  [1, pd.locator('dl').first()],
  [2, pd.locator('ul').first()],
  [3, [field(pd, 'Amount received'), field(pd, 'Date received')]],
  [4, [field(pd, 'Method'), field(pd, 'Reference'), field(pd, 'Note')]],
  [5, pd.getByRole('button', { name: 'Record payment' })],
] });
await pd.getByRole('button', { name: 'Record payment' }).click();
await page.getByText('Payment recorded').first().waitFor(); await wait(4500);
await pd.getByRole('button', { name: 'Close' }).first().click(); await wait(600);
const cb2 = await s.box(card); const hb = await s.box(card.locator('thead'));
await s.snap('06-paid', { clip: { x: cb2.x, y: cb2.y, w: cb2.w, h: (await s.box(rows.nth(3))).y - cb2.y }, marks: [
  [1, r1.locator('td').nth(5)],
  [2, rows.nth(0).locator('td').nth(5)],
  [3, card.getByText(/^Owes you/)],
] });
void hb;

// Carrier portal link
const pc = s.card(page.getByText('Carrier portal link', { exact: true }));
await pc.getByRole('button', { name: 'Create link' }).click();
await pc.getByLabel('Portal link').waitFor(); await wait(700);
const url = await pc.getByLabel('Portal link').inputValue();
const pb = await s.box(pc); const tb2 = await s.box(pc.getByRole('button', { name: 'Turn off' }));
await s.snap('07-portal-link', { clip: { x: pb.x, y: pb.y, w: pb.w, h: tb2.y + tb2.h + 18 - pb.y }, pad: 20, marks: [
  [1, pc.getByLabel('Portal link')],
  [2, pc.getByRole('button', { name: 'Copy' })],
  [3, pc.getByRole('button', { name: 'Create a new link' })],
  [4, pc.getByRole('button', { name: 'Turn off' })],
] });

// What the carrier sees (the link is made with the production address; the same page is opened on the demo server).
const cp = await s.ctx.newPage();
await cp.setViewportSize({ width: 1000, height: 1500 });
await cp.goto(`http://localhost:${port}${new URL(url).pathname}`);
await cp.getByText('Dispatch statements').first().waitFor(); await cp.waitForTimeout(1200);
fs.writeFileSync(path.join(process.argv[3], '_portal.txt'), await cp.locator('body').innerText());
const rect = async (loc) => { const b = await loc.first().boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
const H = Math.min(await cp.evaluate(() => document.documentElement.scrollHeight), 1400);
const marks = [];
for (const [n, loc] of [[1, cp.getByText('Your dispatcher').locator('xpath=ancestor::*[contains(@class,"border")][1]')], [2, cp.getByText('Net to you').locator('xpath=ancestor::*[contains(@class,"grid")][1]')], [3, cp.getByText('Weekly statements', { exact: true }).locator('xpath=ancestor::*[contains(@class,"border")][1]')]]) {
  try { const b = await rect(loc); marks.push({ n, x: b.x * 2, y: b.y * 2, w: b.w * 2, h: Math.min(b.h, H - b.y) * 2 }); } catch { console.log('MISSING portal mark', n); }
}
await cp.screenshot({ path: path.join(process.argv[3], '08-carrier-portal.png'), clip: { x: 0, y: 0, width: 1000, height: H }, animations: 'disabled' });
fs.writeFileSync(path.join(process.argv[3], '08-carrier-portal.json'), JSON.stringify({ dpr: 2, dim: 0.3, maxw: 1280, marks }, null, 1));
console.log('snap 08-carrier-portal', H);
await cp.close();
await s.close();
