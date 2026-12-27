// Screenshots for /help/how-to-use-reports. Demo workspace maya.14 (fictional loads and invoices); the team scope
// picture uses the fictional team owner maya.17.
//   node tools/help-shots/articles/how-to-use-reports.mjs <port> "<raw dir>"
import { open } from '../lib.mjs';

const port = Number(process.argv[2]); const out = process.argv[3];
const s = await open({ port, out, email: 'maya.14@northline-dispatch.test' });
const { page } = s;
const tall = async (h) => { await page.setViewportSize({ width: 1120, height: h }); await page.waitForTimeout(300); };
const range = page.getByRole('combobox', { name: 'Date range' });
const tiles = page.locator('section[aria-label="This month"]');
const chart = page.locator('section', { hasText: 'Gross and profit by month' }).first();
const tabs = page.getByRole('tablist');
const tab = (n) => tabs.getByRole('tab', { name: n });
const span = async (top, bottom, padX = 8) => { const a = await s.box(top); const b = await s.box(bottom); const x = Math.min(a.x, b.x) - padX; return { x, y: a.y - 12, w: Math.max(a.x + a.w, b.x + b.w) - x + padX, h: b.y + b.h - a.y + 24 }; };
const bars = async () => { await page.locator('.recharts-bar-rectangle').first().waitFor(); await page.waitForTimeout(900); };

// 01 The top of the page: date range, in-transit box and this month's tiles
await tall(1700);
await s.go('/app/reports');
await bars();
await s.snap('01-reports-top', { clip: await span(page.getByRole('heading', { name: 'Reports', exact: true }), tiles, 16), pad: 0, marks: [
  [1, range],
  [2, page.getByText('Include loads in transit')],
  [3, tiles],
] });

// 02 The date range list
await range.click();
await page.getByRole('option', { name: 'This year' }).waitFor();
await page.waitForTimeout(300);
const lb = page.getByRole('listbox');
const hb = await s.box(page.getByRole('heading', { name: 'Reports', exact: true })); const lbb = await s.box(lb);
await s.snap('02-date-range', { clip: { x: hb.x - 16, y: hb.y - 16, w: 1120 - hb.x, h: lbb.y + lbb.h - hb.y + 40 }, pad: 0, marks: [
  [1, lb],
] });
await page.getByRole('option', { name: 'Custom range' }).click();
await page.getByLabel('Start date').waitFor();
await page.getByLabel('Start date').fill('2026-10-01');
await page.getByLabel('End date').fill(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date())); // today
await page.waitForLoadState('networkidle');
await bars();
const h3 = await s.box(page.getByRole('heading', { name: 'Reports', exact: true })); const c3 = await s.box(page.getByText('Include loads in transit'));
await s.snap('03-custom-range', { clip: { x: h3.x - 16, y: h3.y - 16, w: 1120 - h3.x, h: c3.y + c3.h - h3.y + 36 }, pad: 0, marks: [
  [1, range],
  [2, [page.getByLabel('Start date'), page.getByLabel('End date')]],
] });

// 04 Gross and profit by month, this year
await s.go('/app/reports?range=this_year');
await page.waitForFunction(() => document.querySelectorAll('.recharts-bar-rectangle').length > 12);
await page.waitForTimeout(900);
await s.snap('04-gross-and-profit', { clip: chart, marks: [
  [1, chart.locator('header')],
  [2, chart.locator('.recharts-wrapper')],
  [3, chart.locator('dl')],
  [4, chart.getByText(/^Est\. profit is gross minus fuel/)],
] });

// 05-07 Profit by carrier, broker and lane (last 90 days)
await s.go('/app/reports?range=last_90');
await bars();
const grp = () => page.locator('section', { hasText: /^Profit by/ }).last();
await grp().locator('tbody tr').first().waitFor();
await s.snap('05-by-carrier', { clip: await span(tabs, grp()), pad: 0, marks: [
  [1, tabs],
  [2, grp().getByRole('columnheader', { name: /Gross/ })],
  [3, grp().locator('tbody tr').first()],
  [4, grp().getByRole('button', { name: 'Export CSV' })],
  [5, grp().getByText(/^Total · /)],
] });
await tab('By broker').click();
await page.getByText('Profit by broker').waitFor(); await grp().locator('tbody tr').first().waitFor(); await page.waitForTimeout(500);
await s.snap('06-by-broker', { clip: await span(tabs, grp()), pad: 0, marks: [
  [1, tab('By broker')],
  [2, grp().locator('tbody tr').first()],
] });
await tab('By lane').click();
await page.getByText('Profit by lane').waitFor(); await grp().locator('tbody tr').first().waitFor(); await page.waitForTimeout(500);
await grp().getByRole('columnheader', { name: /^RPM/ }).click();
await page.waitForTimeout(400);
const laneRows = grp().locator('tbody tr');
const n = await laneRows.count();
await s.snap('07-by-lane', { clip: await span(tabs, laneRows.nth(Math.min(n, 8) - 1)), pad: 0, marks: [
  [1, tab('By lane')],
  [2, grp().getByRole('columnheader', { name: /^RPM/ })],
  [3, laneRows.first().locator('td').first()],
] });

// 08 Broker payments
await tab('Broker payments').click();
const pay = page.locator('section', { hasText: 'From your own invoices to brokers' }).last();
await pay.locator('tbody tr').first().waitFor(); await page.waitForTimeout(500);
const pr = (i) => pay.locator('tbody tr').nth(i);
await s.snap('08-broker-payments', { clip: await span(tabs, pay), pad: 0, marks: [
  [1, tab('Broker payments')],
  [2, pr(0).locator('td').nth(2)],
  [3, [pr(0).locator('td').nth(3), pr(0).locator('td').nth(4)]],
  [4, [pr(0).locator('td').nth(5), pr(0).locator('td').nth(7)]],
  [5, pay.getByRole('link', { name: 'Past-due invoices' }).or(pay.getByRole('button', { name: 'Past-due invoices' }))],
] });
await s.close();

// 09 On a team: the Just me / Team list (fictional team owner)
const t = await open({ port, out, email: 'maya.17@northline-dispatch.test' });
// this demo user is set to the dark theme: switch it to light first
await t.go('/app/settings?tab=appearance');
await t.page.getByRole('radio', { name: /Light/ }).click().catch(() => t.page.getByText('Light', { exact: true }).click());
await t.page.waitForTimeout(800);
await t.go('/app/reports');
const scope = t.page.getByRole('combobox', { name: 'Scope' });
await scope.waitFor();
await scope.click();
await t.page.getByRole('option', { name: 'Team' }).waitFor();
await t.page.waitForTimeout(300);
const h = await t.box(t.page.getByRole('heading', { name: 'Reports', exact: true })); const o = await t.box(t.page.getByRole('listbox'));
await t.snap('09-team-scope', { clip: { x: h.x - 16, y: h.y - 16, w: 1120 - h.x, h: o.y + o.h - h.y + 40 }, pad: 0, marks: [
  [1, [scope, t.page.getByRole('listbox')]],
] });
await t.close();
