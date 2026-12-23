// Screenshots for /help/how-to-import-a-rate-confirmation. Demo workspace maya.11 (run _dispatchA-prep.mjs on the copy first).
// The fictional rate con PDF is made by _dispatchA-files.mjs into <raw dir>/../dispatchA-files. Nothing is saved.
// FMCSA has no record of the fictional MC number, so the broker check in the parse answer is replaced with the
// broker's saved check (same shape as the server's answer).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { open } from '../lib.mjs';
const port = Number(process.argv[2]);
const files = path.join(process.argv[3], '..', 'dispatchA-files').replace(/\\/g, '/');
execFileSync(process.execPath, [fileURLToPath(new URL('./_dispatchA-files.mjs', import.meta.url)), files], { stdio: 'inherit' });
const s = await open({ port, out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1280, height: 900 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const main = page.locator('main');
const dlg = page.getByRole('dialog');
const span = async (a, b, root, padY = 12) => { const x = await s.box(a), y = await s.box(b); const d = await s.box(root); return { x: d.x, y: x.y - padY, w: d.w, h: y.y + y.h + padY - (x.y - padY) }; };

await page.route(/\/api\/loads\/parse$/, async (route) => {
  const resp = await route.fetch(); const j = await resp.json();
  if (j.broker?.match?.id) {
    const b = await (await page.request.get(`http://localhost:${port}/api/brokers/${j.broker.match.id}`)).json();
    const now = new Date().toISOString();
    if (b.vetting?.snapshot) j.vetting = { snapshot: { ...b.vetting.snapshot, checkedAt: now }, flags: [], level: null };
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(j) });
});

// 1. where to start
await s.go('/app/loads', { wait: 1800 });
await hideFloat();
const hb = await s.box(main.getByRole('heading', { name: 'Loads' }).first());
await s.snap('01-import-rate-con-button', { clip: { x: hb.x - 20, y: hb.y - 20, w: 1280 - hb.x, h: 250 }, pad: 0, marks: [
  [1, main.getByRole('button', { name: 'Import rate con' })],
  [2, main.getByRole('button', { name: 'New load' })],
] });

// 2. the import box
await main.getByRole('button', { name: 'Import rate con' }).click(); await dlg.waitFor(); await page.waitForTimeout(1200);
const box = dlg.getByText('Import a rate con', { exact: true }).locator('xpath=ancestor::*[contains(@class,"border")][1]');
const db = await s.box(dlg); const bb = await s.box(box);
await s.snap('02-import-box', { clip: { x: db.x, y: db.y, w: db.w, h: bb.y + bb.h + 110 - db.y }, pad: 0, marks: [
  [1, box],
  [2, dlg.getByRole('button', { name: 'Choose file' })],
  [3, dlg.getByRole('button', { name: 'Paste text' })],
] });

// 3. the form filled from the PDF
await dlg.locator('input[type=file]').first().setInputFiles(`${files}/rate-confirmation-LSF-3655.pdf`);
await dlg.getByText('filled 7 of 7 key fields', { exact: false }).waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
await page.setViewportSize({ width: 1280, height: 2400 }); await page.waitForTimeout(800);
const f = (l, n = 0) => dlg.getByLabel(l, { exact: false }).nth(n);
const result = dlg.getByText('filled 7 of 7 key fields', { exact: false });
const attach = dlg.getByText('Attach rate-confirmation-LSF-3655.pdf', { exact: false });
await dlg.getByRole('checkbox').first().check(); await page.mouse.move(5, 5); await page.waitForTimeout(300);
const check = dlg.getByText('Broker check · MC 2104417').locator('xpath=ancestor::*[contains(@class,"border")][1]');
console.log('CHECK:', (await check.innerText()).replace(/\n+/g, ' | '));
const dt = dlg.locator('input[type="datetime-local"]');
const db2 = await s.box(dlg); const dfb = await s.box(dt.nth(3));
await s.snap('03-filled-form', { clip: { x: db2.x, y: db2.y, w: db2.w, h: dfb.y + dfb.h + 40 - db2.y }, pad: 0, marks: [
  [1, result],
  [2, attach],
  [3, check],
  [4, [f('Reference #'), f('Broker')]],
  [5, [f('Origin city'), f('Destination state')]],
  [6, [f('Facility name', 0), dt.nth(1)]],
  [7, [f('Facility name', 1), dt.nth(3)]],
] });

// 4. rate, terms and notes
const rate = f('Total rate ($)'); const notes = f('Notes');
const rb = await s.box(rate); const nb = await s.box(notes);
await s.snap('04-rate-and-notes', { clip: { x: db2.x, y: rb.y - 50, w: nb.x + nb.w + 24 - db2.x, h: nb.y + nb.h + 20 - (rb.y - 50) }, pad: 0, marks: [
  [1, [rate, f('Loaded miles')]],
  [2, [f('Equipment'), f('Weight (lbs)')]],
  [3, f('Detention rate ($/hr)')],
  [4, f('Free time before detention')],
  [5, notes],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(600);
const leave = page.getByRole('button', { name: /Discard|Leave|Close anyway/ });
if (await leave.count()) await leave.first().click();

// 5. paste text instead
await page.setViewportSize({ width: 1280, height: 1000 }); await page.waitForTimeout(300);
await s.go('/app/loads', { wait: 1500 });
await hideFloat();
await main.getByRole('button', { name: 'Import rate con' }).click(); await dlg.waitFor(); await page.waitForTimeout(1000);
await dlg.getByRole('button', { name: 'Paste text' }).click(); await page.waitForTimeout(400);
const ta = dlg.getByPlaceholder('Paste the rate con', { exact: false });
await ta.fill('Lone Star Freight Brokerage  MC# 2104417  Phone: (214) 555-0142\nLoad #: LSF-3661\nPickup: Fort Worth, TX 76106  12/30/2026 08:00 - 12:00\nDelivery: Oklahoma City, OK 73128  12/31/2026 07:00 - 11:00\nDry Van 53\'  38,000 lbs  205 mi\nTotal Carrier Pay: $640.00');
await page.mouse.move(5, 5); await page.waitForTimeout(300);
const box2 = dlg.getByText('Import a rate con', { exact: true }).locator('xpath=ancestor::*[contains(@class,"border")][1]');
const db3 = await s.box(dlg); const b2 = await s.box(dlg.getByRole('button', { name: 'Fill in from text' }));
await s.snap('05-paste-text', { clip: { x: db3.x, y: db3.y, w: db3.w, h: b2.y + b2.h + 24 - db3.y }, pad: 0, marks: [
  [1, dlg.getByRole('button', { name: 'Paste text' })],
  [2, ta],
  [3, dlg.getByRole('button', { name: 'Fill in from text' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(600);
if (await leave.count()) await leave.first().click();

// 6. the Rate calculator
await page.setViewportSize({ width: 1280, height: 1500 }); await page.waitForTimeout(300);
await s.go('/app/loads/calculator', { wait: 1800 });
await hideFloat();
const card = main.locator('section').filter({ has: page.getByRole('heading', { name: 'Rate con or load details', exact: true }) }).first();
await card.locator('input[type=file]').first().setInputFiles(`${files}/rate-confirmation-LSF-3655.pdf`);
await card.getByText('Recognized:').waitFor({ timeout: 30000 }); await page.waitForTimeout(2000);
console.log('CALC:', (await main.innerText()).replace(/\n+/g, ' | ').slice(0, 1800));
const save = main.getByRole('button', { name: 'Save as load' });
const top = await s.box(main.getByRole('heading', { name: /Rate calculator/ }).first()); const cb = await s.box(card); const mb = await s.box(main);
await s.snap('06-rate-calculator', { clip: { x: top.x - 20, y: top.y - 20, w: mb.x + mb.w - top.x, h: cb.y + cb.h + 30 - top.y + 20 }, pad: 0, marks: [
  [1, card.getByRole('button', { name: 'Choose file' })],
  [2, card.getByText('filled 7 of 7 key fields', { exact: false })],
  [3, card.getByText('Recognized:').locator('xpath=..')],
  [4, save],
] });
await s.close();
