// Screenshots for /help/how-to-manage-load-documents. Demo workspace maya.11.
// Run _dispatchA-prep.mjs on the copy first: it removes the documents this script uploads to load LSF-3581.
// The fictional PDFs are made by _dispatchA-files.mjs into <raw dir>/../dispatchA-files.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { open } from '../lib.mjs';
const files = path.join(process.argv[3], '..', 'dispatchA-files').replace(/\\/g, '/');
execFileSync(process.execPath, [fileURLToPath(new URL('./_dispatchA-files.mjs', import.meta.url)), files], { stdio: 'inherit' });
// Same fictional files, named for the load in the pictures.
fs.copyFileSync(`${files}/rate-confirmation-LSF-3655.pdf`, `${files}/rate-confirmation-LSF-3581.pdf`);
fs.copyFileSync(`${files}/POD-LSF-3655-signed.pdf`, `${files}/POD-LSF-3581-signed.pdf`);
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1440, height: 1000 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const main = page.locator('main');
const dlg = page.getByRole('dialog');
const tr = (t) => main.locator('tbody tr', { hasText: t }).first();
const dtab = (n) => dlg.first().getByRole('tab', { name: new RegExp(`^${n}`) }).first();

// 1. where the documents are
await s.go('/app/loads?q=Dallas', { wait: 1800 });
await hideFloat();
const table = main.locator('table').first();
const r = tr('LSF-3581'); const r0 = main.locator('tbody tr').nth(3);
const tb = await s.box(table); const rb = await s.box(r0);
await s.snap('01-paperwork-in-the-list', { clip: { x: tb.x, y: tb.y, w: tb.w, h: rb.y + rb.h + 6 - tb.y }, pad: 10, marks: [
  [1, r.locator('td').nth(7)],
  [2, r.getByRole('button', { name: 'Documents' })],
  [3, tr('LSF-3507').locator('td').nth(7)],
] });

// 2. the Documents tab
await page.setViewportSize({ width: 1280, height: 1300 }); await page.waitForTimeout(400);
await r.locator('td').first().click(); await dlg.first().waitFor(); await page.waitForTimeout(1500);
await dtab('Documents').click(); await page.waitForTimeout(1200);
const d = dlg.first();
console.log('DOCS TAB:', (await d.innerText()).replace(/\n+/g, ' | '));
await s.snap('02-documents-tab', { clip: d, marks: [
  [1, dtab('Documents')],
  [2, d.getByRole('button', { name: 'Choose files' })],
  [3, d.getByText('or drop them here', { exact: false })],
] });

// 3. confirm each file's type
await d.getByLabel('Choose document files').setInputFiles(['rate-confirmation-LSF-3581.pdf', 'BOL-884120.pdf', 'POD-LSF-3581-signed.pdf', 'scan-0412.pdf'].map((f) => `${files}/${f}`));
await page.waitForTimeout(1000);
const types = d.getByLabel('Type');
console.log('TYPES:', await types.allInnerTexts());
await s.pick(types.nth(3), 'Lumper receipt');
await page.mouse.move(5, 5); await page.waitForTimeout(300);
const up = d.getByRole('button', { name: /^Upload 4 files$/ });
await s.snap('03-confirm-types', { clip: d, marks: [
  [1, [types.nth(0), types.nth(2)]],
  [2, types.nth(3)],
  [3, d.getByLabel('Expires (optional)').first()],
  [4, d.getByRole('button', { name: /^Remove / }).first()],
  [5, up],
  [6, d.getByRole('button', { name: 'Clear' })],
] });

// 4. the uploaded documents
await up.click();
const toast = page.getByText('4 documents uploaded');
await toast.waitFor({ timeout: 20000 }); await page.waitForTimeout(5500);
console.log('LIST:', (await d.innerText()).replace(/\n+/g, ' | ').slice(0, 1200));
const row = d.locator('li', { hasText: 'POD-LSF-3581-signed.pdf' }).first();
await s.snap('04-document-list', { clip: d, marks: [
  [1, row],
  [2, row.getByRole('button', { name: 'Download' })],
  [3, row.getByRole('button', { name: 'Edit type or expiry' })],
  [4, row.getByRole('button', { name: 'Replace file' })],
  [5, row.getByRole('button', { name: 'Delete', exact: true })],
] });

// 5. edit a document
await d.locator('li', { hasText: 'scan-0412.pdf' }).first().getByRole('button', { name: 'Edit type or expiry' }).click(); await page.waitForTimeout(600);
const ed = dlg.last();
await s.snap('05-edit-document', { clip: ed, pad: 26, marks: [
  [1, ed.getByLabel('Type')],
  [2, ed.getByLabel('Expires', { exact: false })],
  [3, ed.getByRole('button', { name: 'Save' })],
] });
await ed.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(400);
await page.keyboard.press('Escape'); await page.waitForTimeout(600);

// 6. the chips turn green
await page.setViewportSize({ width: 1440, height: 1000 }); await page.waitForTimeout(300);
await s.go('/app/loads?q=Dallas', { wait: 1800 });
await hideFloat();
const r2 = tr('LSF-3581'); const tb2 = await s.box(main.locator('table').first()); const rb2 = await s.box(main.locator('tbody tr').nth(2));
await s.snap('06-paperwork-complete', { clip: { x: tb2.x, y: tb2.y, w: tb2.w, h: rb2.y + rb2.h + 6 - tb2.y }, pad: 10, marks: [
  [1, r2.locator('td').nth(7)],
] });
await s.close();
