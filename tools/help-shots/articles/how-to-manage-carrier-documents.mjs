import path from 'node:path';
import { open } from '../lib.mjs';
import { MAILBOX, dialog, field, openCustomer, apiCall, hideDock } from './_salesb.mjs';
// Small fictional placeholder PDFs (made for these screenshots) live in a scratch folder given as the third argument.
const FILES = process.argv[4];
const f = (n) => path.join(FILES, n);
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], fixtures: MAILBOX });
const { page } = s;
const wait = (ms) => page.waitForTimeout(ms);
await openCustomer(s);
const custId = page.url().split('/').pop();
const carrierId = (await apiCall(page, 'GET', `/api/customers/${custId}`)).customer.carrier.id;
// Start clean so the script can run again.
for (const d of (await apiCall(page, 'GET', `/api/documents?carrierId=${carrierId}`)).items) await apiCall(page, 'DELETE', `/api/documents/${d.id}`);
await openCustomer(s);
await page.setViewportSize({ width: 1120, height: 1500 }); await wait(300);
await page.getByRole('tab', { name: /Documents/ }).click(); await wait(600);
const docs = s.card(page.getByText('Documents', { exact: true }).last());
const input = page.getByLabel('Choose document files');
const upload = async () => { await docs.getByRole('button', { name: /^Upload \d+ file/ }).click(); await page.getByText(/documents? uploaded/).first().waitFor(); await wait(4500); };
// One document is already there when the article starts.
await input.setInputFiles([f('MC authority letter - Red River Transport.pdf')]); await wait(400);
await upload();
const main = page.locator('main'); const mb = await s.box(main); const tb = await s.box(page.getByRole('tablist').first()); const db = await s.box(docs);
await s.snap('01-documents-tab', { clip: { x: mb.x, y: tb.y - 12, w: mb.w, h: db.y + db.h + 12 - tb.y }, marks: [
  [1, page.getByRole('tab', { name: /Documents/ })],
  [2, page.getByRole('heading', { name: 'Dispatch agreement' }).locator('xpath=ancestor::section[1]')],
  [3, docs.getByRole('button', { name: 'Choose files' })],
  [4, docs.getByRole('button', { name: 'Request documents' })],
  [5, docs.locator('ul').last()],
] });

// Request documents (the email is not sent)
await docs.getByRole('button', { name: 'Request documents' }).click(); await wait(900);
const cd = page.getByRole('dialog').last();
await s.snap('05-request-documents', { clip: cd, marks: [
  [1, cd.locator('input[type="email"], input').nth(0).locator('xpath=ancestor::div[contains(@class,"grid")][1]')],
  [2, cd.locator('textarea').first()],
  [3, cd.getByRole('button', { name: /^Send/ }).first()],
] });
await cd.getByRole('button', { name: 'Close' }).click(); await wait(300);

// Choose files: each one waits with its type and expiry
await input.setInputFiles([f('W-9 Red River Transport.pdf'), f('COI Red River Transport 2027.pdf'), f('Northgate notice - Red River.pdf')]); await wait(500);
const pend = docs.locator('ul').first().locator('li');
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
await pend.nth(1).locator('input[type="date"]').fill(day(21));
await s.pick(pend.nth(2).getByRole('combobox'), 'Notice of assignment');
await wait(300);
await s.snap('02-confirm-files', { clip: docs, marks: [
  [1, pend.nth(0).locator('xpath=./div[1]')],
  [2, pend.nth(2).getByRole('combobox')],
  [3, pend.nth(1).locator('input[type="date"]')],
  [4, pend.nth(0).getByRole('button', { name: /^Remove / })],
  [5, docs.getByRole('button', { name: /^Upload \d+ file/ })],
  [6, docs.getByRole('button', { name: 'Clear' })],
] });
await upload();
const list = docs.locator('ul').last();
const coi = list.locator('li', { hasText: 'COI Red River' });
await s.snap('03-document-list', { clip: docs, marks: [
  [1, coi.locator('button').first()],
  [2, coi.locator('div.flex-wrap').first()],
  [3, coi.getByRole('button', { name: 'Download' })],
  [4, coi.getByRole('button', { name: 'Edit type or expiry' })],
  [5, coi.getByRole('button', { name: 'Replace file' })],
  [6, coi.getByRole('button', { name: 'Delete' })],
] });
await page.setViewportSize({ width: 1120, height: 860 }); await wait(300);
await coi.getByRole('button', { name: 'Edit type or expiry' }).click();
const ed = dialog(page, 'Edit document');
await ed.getByLabel('Type').waitFor();
await s.snap('04-edit-document', { clip: ed, pad: 30, marks: [
  [1, field(ed, 'Type')],
  [2, field(ed, 'Expires')],
  [3, ed.getByRole('button', { name: 'Save' })],
] });
await ed.getByRole('button', { name: 'Cancel' }).click();

// The checklist on the Overview tab
await page.getByRole('tab', { name: 'Overview' }).click(); await wait(600); await hideDock(page);
const chk = s.card(page.getByText('Paperwork checklist', { exact: true }));
await chk.scrollIntoViewIfNeeded();
await s.snap('06-paperwork-checklist', { clip: chk, marks: [
  [1, chk.locator('ul').first()],
  [2, chk.getByRole('button', { name: 'Manage' })],
] });
await s.close();
