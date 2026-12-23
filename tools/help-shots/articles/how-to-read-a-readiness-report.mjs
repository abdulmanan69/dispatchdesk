// Help Center: How to read a carrier readiness report. All FMCSA answers are fictional fixtures (_leadsA-newauth.mjs).
import { open } from '../lib.mjs';
import { guard } from './_leadsA.mjs';
import { install, NA_ROWS, MINE_DOT } from './_leadsA-newauth.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
await guard(ctx);
await install(ctx);
const row = NA_ROWS.find((r) => r.dot === MINE_DOT);

await page.setViewportSize({ width: 1500, height: 1500 });
await s.go('/app/new-authority?state=TX&window=new90');
await page.locator('tbody').getByText(row.name).waitFor();
await page.waitForTimeout(500);
const tr = page.locator('tbody tr').filter({ hasText: row.name });
const icon = tr.getByRole('button', { name: /^Readiness report for/ });
const tb = await s.box(tr);
await s.snap('01-open-the-report', { clip: { x: tb.x, y: tb.y - 60, w: tb.w, h: tb.h + 120 }, pad: 0, marks: [[1, icon]] });
await icon.click();
const dlg = page.getByRole('dialog').first();
await dlg.getByText('Registered (census)').waitFor();
await page.waitForTimeout(500);
const checks = dlg.locator('ul.divide-y').first();
const cb = await s.box(checks); const db = await s.box(dlg);
const tiles = dlg.getByText('Registered (census)').locator('xpath=ancestor::div[contains(@class,"grid")][1]');
await s.snap('02-dates-and-broker-note', { clip: { x: db.x, y: db.y, w: db.w, h: cb.y - db.y }, pad: 24, marks: [
  [1, dlg.getByText(/^MC \d+/).locator('xpath=..')],
  [2, tiles],
  [3, dlg.getByText(/broker/i).first()],
  [4, dlg.getByText('This carrier is in your list.')],
] });
const li = checks.locator('li');
const n = await li.count();
await s.snap('03-checks', { clip: checks, pad: 24, marks: Array.from({ length: n }, (_, i) => [i + 1, li.nth(i)]) });
await s.snap('04-sources-and-buttons', { clip: { x: db.x, y: cb.y + cb.h, w: db.w, h: db.y + db.h - (cb.y + cb.h) }, pad: 24, marks: [
  [1, dlg.getByText(/, read /).first().locator('xpath=..')],
  [2, dlg.getByRole('button', { name: 'Copy summary' })],
  [3, dlg.getByRole('button', { name: 'Email summary' })],
  [4, dlg.getByRole('button', { name: 'Done' })],
] });
await s.close();
process.exit(process.exitCode || 0);
