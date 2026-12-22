// Screenshots for /help/how-to-send-an-invoice-to-factoring. Demo workspace maya.14; Red River Transport has a
// fictional factoring company (Cumberland Trail Factoring) in the demo copy.
//   node tools/help-shots/articles/how-to-send-an-invoice-to-factoring.mjs <port> "<raw dir>"
// Nothing is sent: the Send to factoring window is photographed and closed with Cancel, and send requests are blocked.
import { open } from '../lib.mjs';

const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.14@northline-dispatch.test' });
const { page } = s;
await page.route(/\/api\/invoices\/[^/]+\/(send|send-to-factoring|payments)$/, (r) => r.abort());

const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const rows = page.locator('tbody tr');
const tall = async (h) => { await page.setViewportSize({ width: 1120, height: h }); await page.waitForTimeout(300); };
const field = (root, label) => root.getByText(label, { exact: true }).first().locator('xpath=ancestor::div[contains(concat(" ", @class, " "), " space-y-1 ")][1]');
const editor = () => page.getByRole('dialog', { name: /^Invoice #\d+ · freight$/ });
const openInvoice = async (url, text) => {
  await s.go(url);
  await rows.filter({ hasText: text }).first().click();
  await editor().getByText('Line items').waitFor();
  await page.waitForTimeout(500);
};

// 01 A freight invoice of a carrier that factors: the note, the remit-to and the button
await tall(1400);
await openInvoice('/app/invoices?status=draft', 'LSF-4172');
const ed = editor();
await s.snap('01-factored-invoice', { clip: ed, marks: [
  [1, ed.getByText(/^Factors with /)],
  [2, field(ed, 'Remit to')],
  [3, btn('Send to factoring', ed)],
] });

// 02 The Send to factoring window with the full packet
await btn('Send to factoring', ed).click();
const fm = page.getByRole('dialog', { name: /^Send invoice #\d+ to factoring$/ });
await fm.getByText('Attachments').waitFor();
await page.waitForTimeout(500);
await s.calm();
await s.snap('02-send-to-factoring', { clip: fm, marks: [
  [1, fm.getByText(/^To /)],
  [2, fm.locator('ul').first()],
  [3, [field(fm, 'Subject'), field(fm, 'Message')]],
  [4, btn('Send packet', fm)],
] });
await btn('Cancel', fm).click();
await fm.waitFor({ state: 'detached' });
await ed.getByRole('button', { name: 'Close' }).click();

// 03 Missing paperwork: a load with no documents
await openInvoice('/app/invoices?status=open&q=Lone', 'LSF-4149');
await btn('Send to factoring', editor()).click();
await fm.getByText('Attachments').waitFor();
await page.waitForTimeout(500);
await s.snap('03-missing-paperwork', { clip: fm, marks: [
  [1, fm.getByRole('list', { name: 'Missing paperwork' })],
] });
await btn('Cancel', fm).click();
await fm.waitFor({ state: 'detached' });
await editor().getByRole('button', { name: 'Close' }).click();

// 04 After sending: the Submitted badge and the Factoring summary
await openInvoice('/app/invoices?status=open&q=Lone', 'LSF-4115');
const ed3 = editor();
const sum = ed3.locator('section', { hasText: 'Reserve still due' }).last();
await s.snap('04-submitted', { clip: ed3, marks: [
  [1, ed3.getByText(/^Submitted to /)],
  [2, sum],
  [3, ed3.getByText('Payments', { exact: true }).locator('xpath=..')],
  [4, btn('Record payment', ed3)],
] });

// 05 Record payment on a factored invoice: the Type field and Use carrier terms
await btn('Record payment', ed3).click();
const pm = page.getByRole('dialog', { name: /^Record payment · #\d+$/ });
await pm.waitFor();
await s.pick(pm.getByRole('combobox').first(), 'Factoring fee');
await btn('Use carrier terms', pm).click();
await page.waitForTimeout(300);
await s.snap('05-factoring-payment', { clip: pm, marks: [
  [1, field(pm, 'Type')],
  [2, field(pm, 'Fee amount ($)')],
  [3, btn('Use carrier terms', pm).locator('xpath=..')],
  [4, pm.getByRole('button', { name: 'Record fee' })],
] });
await btn('Cancel', pm).click();
await tall(860);
await s.close();
