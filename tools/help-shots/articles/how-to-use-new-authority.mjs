// Help Center: How to use New authority. All FMCSA answers are fictional fixtures (_leadsA-newauth.mjs).
import { open } from '../lib.mjs';
import { guard } from './_leadsA.mjs';
import { install, NA_ROWS, MINE_DOT, TEAM_DOT } from './_leadsA-newauth.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
let seqName = null;
await guard(ctx);
await install(ctx, { seqName: () => seqName });
const name = (dot) => NA_ROWS.find((r) => r.dot === dot).name;

await page.setViewportSize({ width: 1500, height: 1250 });
await s.go('/app/new-authority');
await page.evaluate(() => localStorage.removeItem('dd:new-authority:state'));
await s.go('/app/new-authority');
const main = page.locator('main');
await page.getByText('Pick a state', { exact: true }).last().waitFor();
await page.waitForTimeout(500);
const chips = page.getByRole('radiogroup', { name: 'Registration window' });
const filters = s.card(chips);
const stateSel = page.getByLabel('State', { exact: false }).first();
const eqSel = page.getByLabel('Equipment or cargo');
const emailBox = page.getByLabel('Has an email on file');
const results = () => s.card(page.getByRole('heading', { name: /^(Registered in|Reaching)/ }));
const mb = await s.box(main); const r0 = await s.box(results());
await s.snap('01-new-authority-page', { clip: { x: mb.x, y: mb.y, w: mb.w, h: r0.y + r0.h + 24 - mb.y }, pad: 0, marks: [
  [1, filters],
  [2, results()],
] });

await s.pick(stateSel, 'TX');
await chips.getByRole('radio', { name: 'Last 90 days' }).click();
await page.locator('tbody').getByText(NA_ROWS[0].name).waitFor();
await page.waitForTimeout(600);
await s.snap('02-window-and-state', { clip: filters, pad: 24, marks: [
  [1, chips],
  [2, stateSel],
  [3, eqSel],
  [4, emailBox.locator('xpath=ancestor::label[1]').or(emailBox).first()],
] });

const res = results();
const tr = res.locator('tbody tr');
const rowOf = (dot) => tr.filter({ hasText: name(dot) });
const td = (row, i) => row.locator('td').nth(i);
await s.snap('03-results', { clip: res, marks: [
  [1, res.locator('h2').locator('xpath=..')],
  [2, td(tr.nth(0), 1)],
  [3, td(tr.nth(0), 2)],
  [4, td(tr.nth(0), 3)],
  [5, td(tr.nth(0), 4)],
  [6, [td(tr.nth(0), 5), td(tr.nth(0), 6)]],
  [7, td(tr.nth(0), 7)],
  [8, rowOf(MINE_DOT).getByText('In your list')],
] });

// Row actions
const r2 = tr.nth(2);
const b2 = await s.box(r2); const b4 = await s.box(tr.nth(4)); const rb = await s.box(res);
await s.snap('04-row-actions', { clip: { x: rb.x + rb.w * 0.5, y: b2.y - 8, w: rb.w * 0.5, h: b4.y + b4.h - b2.y + 16 }, pad: 0, marks: [
  [1, r2.getByRole('button', { name: /Check/ })],
  [2, r2.getByRole('button', { name: /^Readiness report for/ })],
  [3, r2.getByRole('button', { name: /^Add .* to my list/ })],
  [4, td(r2, 3)],
] });

// Select and add
await tr.nth(2).getByRole('checkbox').check();
await tr.nth(3).getByRole('checkbox').check();
const seq = res.getByLabel('Add to sequence');
await seq.click(); await page.waitForTimeout(250);
seqName = (await page.getByRole('option').nth(1).textContent()).replace(/^Add to /, '').trim();
await page.getByRole('option').nth(1).click();
await page.waitForTimeout(300);
const addBtn = res.getByRole('button', { name: 'Add 2 to my list' });
const b5 = await s.box(tr.nth(4));
await s.snap('05-select-and-add', { clip: { x: rb.x, y: rb.y, w: rb.w, h: b5.y - rb.y }, pad: 24, marks: [
  [1, [tr.nth(2).getByRole('checkbox'), tr.nth(3).getByRole('checkbox')]],
  [2, seq],
  [3, addBtn],
] });
await addBtn.click();
const toast = page.getByText(/^Added 2 to your list/);
await toast.waitFor();
await page.waitForTimeout(500);
const tb = await s.box(toast);
const top = Math.min(rb.y, tb.y - 30); const bottom = Math.max(b5.y, tb.y + tb.h + 30);
// The floating dock (call pill, AI, Map) sits under the toast: hide it for this picture.
await page.evaluate(() => { for (const b of document.querySelectorAll('button,a')) { if (!/^(AI|Map)$/.test(b.textContent.trim())) continue; let e = b; while (e && getComputedStyle(e).position !== 'fixed') e = e.parentElement; if (e) e.style.display = 'none'; } });
await s.snap('06-added', { clip: { x: mb.x, y: top, w: Math.max(mb.w, tb.x + tb.w + 40 - mb.x), h: bottom - top }, pad: 0, marks: [
  [1, toast],
  [2, [tr.nth(2).getByText('In your list'), tr.nth(3).getByText('In your list')]],
] });
await page.waitForTimeout(4500);

// A teammate has the carrier
const team = rowOf(TEAM_DOT);
await team.getByRole('button', { name: /^Add .* to my list/ }).click();
const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog')).first();
await dlg.waitFor();
await page.waitForTimeout(400);
await s.snap('07-teammate-has-it', { clip: dlg, pad: 40, marks: [
  [1, dlg.getByText(/already has this carrier/)],
  [2, dlg.getByRole('button', { name: 'Add anyway' })],
  [3, dlg.getByRole('button', { name: 'Cancel' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(400);
const tbT = await s.box(team); const rb2 = await s.box(res);
await s.snap('08-notes-and-pages', { clip: { x: rb2.x, y: tbT.y - 8, w: rb2.w, h: rb2.y + rb2.h - tbT.y + 8 }, pad: 24, marks: [
  [1, team.locator('td').nth(7)],
  [2, res.getByText(/Registered is the USDOT add date/)],
  [3, res.getByRole('button', { name: 'Next' }).locator('xpath=..')],
] });
await s.close();
process.exit(process.exitCode || 0);
