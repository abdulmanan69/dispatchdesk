// Screenshots for /help/how-to-use-invoices. Demo workspace maya.14 (fictional invoices and loads).
//   node tools/help-shots/articles/how-to-use-invoices.mjs <port> "<raw dir>"
// Nothing is sent: the Email invoice window is photographed and closed with Cancel, and every send request is blocked.
import { open } from '../lib.mjs';

const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.14@northline-dispatch.test' });
const { page } = s;
await page.route(/\/api\/invoices\/[^/]+\/(send|send-to-factoring)$/, (r) => r.abort());

const main = page.locator('main');
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const stat = (label) => page.getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"stat-card")][1]');
const rows = page.locator('tbody tr');
const tall = async (h) => { await page.setViewportSize({ width: 1120, height: h }); await page.waitForTimeout(300); };
const field = (root, label) => root.getByText(label, { exact: true }).first().locator('xpath=ancestor::div[contains(concat(" ", @class, " "), " space-y-1 ")][1]');

// 01 The page: header buttons, the four tiles and the aging card
await s.go('/app/invoices');
await page.getByText('Open receivables').waitFor();
const aging = page.locator('section', { hasText: 'Aging (days since issued)' }).first();
await s.snap('01-invoices-page', { clip: { x: 0, y: 0, w: 1120, h: 560 }, pad: 0, marks: [
  [1, btn('New invoice')],
  [2, btn('Export CSV for QuickBooks')],
  [3, [stat('Open receivables'), stat('Drafts')]],
  [4, aging],
] });

// 02 Tabs, search, kind filter and the list
const tabs = page.getByRole('tablist');
const listCard = page.locator('section', { has: page.getByRole('searchbox', { name: 'Search invoices' }) }).first();
await tall(1500);
const span = async (top, bottom) => { const a = await s.box(top); const b = await s.box(bottom); return { x: a.x - 8, y: a.y - 12, w: a.w + 16, h: b.y + b.h - a.y + 24 }; };
await s.snap('02-tabs-and-list', { clip: await span(tabs, rows.nth(3)), pad: 0, marks: [
  [1, tabs],
  [2, page.getByRole('searchbox', { name: 'Search invoices' })],
  [3, page.getByRole('combobox', { name: 'Kind' })],
  [4, rows.nth(2)],
  [5, rows.nth(2).locator('td').last()],
] });

// 03 Past due tab
await s.go('/app/invoices?status=overdue');
await rows.first().waitFor();
await page.waitForTimeout(400);
await s.snap('03-past-due', { clip: await span(tabs, rows.last()), pad: 0, marks: [
  [1, tabs.getByRole('tab', { name: /Past due/ })],
  [2, rows.nth(0).locator('td').nth(4)],
  [3, rows.nth(0).locator('td').last()],
] });
await tall(860);

// 04 New invoice: pick a delivered load
await s.go('/app/invoices');
await btn('New invoice').click();
const nw = page.getByRole('dialog', { name: 'New invoice' });
await nw.locator('li').first().waitFor();
await page.waitForTimeout(400);
await s.snap('04-new-invoice', { clip: nw, marks: [
  [1, nw.getByRole('searchbox')],
  [2, nw.getByRole('combobox')],
  [3, nw.getByRole('button', { name: 'Create draft' }).first()],
  [4, nw.getByRole('button', { name: /^Open #/ }).first()],
] });
await nw.getByRole('button', { name: 'Close' }).click();

// 05-07 The draft editor (invoice #1210, Dallas to Memphis)
await s.go('/app/invoices?status=draft');
await rows.filter({ hasText: 'Lone Star Freight Brokerage' }).first().click();
const ed = page.getByRole('dialog', { name: /^Invoice #\d+ · freight$/ });
await ed.getByText('Line items').waitFor();
await tall(1500);
await page.waitForTimeout(500);
// add a detention line so the picture shows more than one line
if (await ed.locator('input[type=number]').count() < 4) {
  await btn('Detention', ed).click();
  const qty = ed.locator('input[type=number]');
  await qty.nth(2).fill('2');
  await qty.nth(3).fill('50');
  await ed.getByRole('textbox').nth(1).fill('Detention 2 h at $50.00/h');
}
await page.waitForTimeout(300);
const lines = ed.locator('section').first();
const statusRow = lines.locator('xpath=preceding-sibling::div[1]');
const hb = await s.box(ed.locator('header').first());
const lb = await s.box(lines);
await s.snap('05-draft-line-items', { clip: { x: hb.x, y: hb.y, w: hb.w, h: lb.y + lb.h - hb.y }, marks: [
  [1, statusRow],
  [2, lines.locator('div.grid').first()],
  [3, btn('Lumper reimbursement', ed).locator('xpath=..')],
  [4, ed.getByRole('button', { name: 'Remove line' }).last()],
  [5, lines.locator('dl')],
] });
const details = ed.locator('section').nth(1);
await s.snap('06-draft-details', { clip: details, marks: [
  [1, [field(ed, 'Bill to'), field(ed, 'Bill-to email')]],
  [2, [field(ed, 'Due date'), field(ed, 'Terms')]],
  [3, field(ed, 'Remit to')],
  [4, field(ed, 'Notes on the invoice')],
  [5, ed.getByRole('switch').locator('xpath=ancestor::div[1]')],
] });
const foot = ed.locator('footer');
await s.snap('07-draft-buttons', { clip: foot, pad: 24, marks: [
  [1, btn('Delete draft', ed)],
  [2, [btn('Print', ed), btn('Download PDF', ed)]],
  [3, btn('Save', ed)],
  [4, btn('Mark sent', ed)],
  [5, btn('Send to factoring', ed)],
  [6, btn('Email invoice', ed)],
] });
await tall(860);

// 08 Email invoice (saves the draft first, then opens the window; closed with Cancel)
await btn('Email invoice', ed).click();
const em = page.getByRole('dialog', { name: /^Email invoice #\d+$/ });
await em.getByText('Attach from the load').waitFor();
await page.waitForTimeout(500);
await s.calm();
await tall(1100);
await s.snap('08-email-invoice', { clip: em, marks: [
  [1, em.locator('input[type=email]')],
  [2, em.getByRole('button', { name: 'Use a template' })],
  [3, [field(em, 'Subject'), field(em, 'Message')]],
  [4, em.locator('ul').last()],
  [5, btn('Send', em)],
] });
await btn('Cancel', em).click();
await em.waitFor({ state: 'detached' });
await tall(860);
await ed.getByRole('button', { name: 'Close' }).click();
await ed.waitFor({ state: 'detached' });

// 09 A sent invoice: Void, Record payment, Email again
await s.go('/app/invoices?status=open&q=Peachtree');
await rows.filter({ hasText: 'Peachtree Logistics Group' }).first().waitFor();
const target = rows.filter({ hasText: 'PLG-2363' }).first();
await target.click();
const ed2 = page.getByRole('dialog', { name: /^Invoice #\d+ · freight$/ });
await btn('Record payment', ed2).waitFor();
await tall(1300);
await page.waitForTimeout(400);
await s.snap('09-sent-invoice', { clip: ed2, marks: [
  [1, ed2.locator('section').first().locator('xpath=preceding-sibling::div[1]')],
  [2, btn('Void', ed2)],
  [3, btn('Record payment', ed2)],
  [4, btn('Email again', ed2)],
] });
await tall(860);

// 10 Record payment
await btn('Record payment', ed2).click();
const pm = page.getByRole('dialog', { name: /^Record payment · #\d+$/ });
await pm.waitFor();
await pm.getByRole('spinbutton').fill('200.00');
await pm.getByRole('combobox').fill('ACH');
await field(pm, 'Reference').locator('input').fill('ACH 60418827');
await pm.getByText(/^Open balance/).click();
await page.waitForTimeout(300);
if (!(await pm.isVisible())) throw new Error('payment window closed');
await tall(1100);
await s.snap('10-record-payment', { clip: pm, marks: [
  [1, pm.getByText(/^Open balance/)],
  [2, field(pm, 'Amount received ($)')],
  [3, field(pm, 'Date received')],
  [4, [field(pm, 'Method'), field(pm, 'Reference')]],
  [5, pm.getByRole('button', { name: 'Record payment' })],
] });
// Record it for real in the demo copy, so the next picture shows the payment list.
await pm.getByRole('button', { name: 'Record payment' }).click();
await pm.waitFor({ state: 'detached' });
await ed2.getByText('Payments', { exact: true }).waitFor();
await page.waitForTimeout(600);
await s.calm();
await tall(1300);
const pays = ed2.getByText('Payments', { exact: true }).locator('xpath=..');
await s.snap('11-partly-paid', { clip: ed2, marks: [
  [1, ed2.locator('section').first().locator('xpath=preceding-sibling::div[1]').locator('span').first()],
  [2, ed2.locator('section').first().locator('dl')],
  [3, pays],
] });
await tall(860);
await s.close();
