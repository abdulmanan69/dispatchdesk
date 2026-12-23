import { open } from '../lib.mjs';
import { MAILBOX, row, field, openCustomer, hideDock } from './_salesb.mjs';
const port = Number(process.argv[2]);
const DAY = 86400000;
// The FMCSA watch runs overnight in production and not on the local demo. Two rows of the list get a different
// (fictional) result so the picture shows more than one kind of label.
const LIST = { '/api/customers': (j) => {
  for (const c of j.items || []) {
    if (/MAGNOLIA/i.test(c.carrier?.companyName || '') && c.fmcsa) c.fmcsa = { ...c.fmcsa, insuranceOnFile: false };
    if (/CEDAR FORK/i.test(c.carrier?.companyName || '') && c.fmcsa) c.fmcsa = { ...c.fmcsa, lastChange: { at: new Date(Date.now() - 3 * DAY).toISOString(), items: [] } };
  }
  return j;
} };
const s = await open({ port, out: process.argv[3], fixtures: { ...MAILBOX, ...LIST } });
const { page } = s;
const wait = (ms) => page.waitForTimeout(ms);
const main = page.locator('main');

// The list (wide window: the table has eleven columns)
await page.setViewportSize({ width: 1640, height: 900 });
await s.go('/app/customers');
await hideDock(page);
const r = row(page, 'RED RIVER');
await r.waitFor();
const table = page.locator('table').last();
const th = (name) => table.locator('thead th', { hasText: name }).first();
const colBox = async (a, b) => { const A = await s.box(th(a)); const B = await s.box(th(b)); const T = await s.box(table.locator('tbody')); return { x: A.x, y: A.y, w: B.x + B.w - A.x, h: T.y + T.h - A.y }; };
const mb = await s.box(main); const tbx = await s.box(table);
await s.snap('01-customers-list', { clip: { x: mb.x, y: mb.y, w: mb.w, h: tbx.y + tbx.h + 16 - mb.y }, marks: [
  [1, page.getByRole('tablist').first()],
  [2, page.getByLabel('Search customers')],
  [3, page.getByLabel('Sort')],
  [4, await colBox('Status', 'Paperwork')],
  [5, await colBox('Fee', 'Avg RPM')],
  [6, r.locator('td').first()],
  [7, page.getByRole('link', { name: 'View opportunities' })],
] });

// One customer: header, numbers and tabs
await page.setViewportSize({ width: 1280, height: 1000 });
await openCustomer(s);
const tabs = page.getByRole('tablist').first();
const hb = await s.box(main); const tb = await s.box(tabs);
const stat = page.getByText('Loads hauled', { exact: true }).locator('xpath=ancestor::div[contains(@class,"grid")][1]');
await s.snap('02-customer-header', { clip: { x: hb.x, y: hb.y, w: hb.w, h: tb.y + tb.h + 14 - hb.y }, marks: [
  [1, page.getByText(/signed [A-Z][a-z]{2} \d/).first()],
  [2, [main.locator('a[href^="tel:"]', { hasText: 'Call' }), main.getByRole('button', { name: 'Email', exact: true })]],
  [3, page.getByRole('link', { name: 'Carrier profile' })],
  [4, page.getByRole('button', { name: 'Add load' }).first()],
  [5, stat],
  [6, tabs],
] });

// Overview: the whole tab
await page.setViewportSize({ width: 1280, height: 3200 }); await wait(500);
await hideDock(page);
const cardOf = (t) => s.card(page.getByText(t, { exact: true }).first());
const grid = cardOf('Paperwork checklist').locator('xpath=ancestor::div[contains(@class,"grid")][1]');
const left = [cardOf('Rates, terms and rules'), cardOf('Factoring'), cardOf('Preferred lanes')];
await s.snap('03-overview', { clip: grid, maxw: 1100, marks: [
  [1, left[0]],
  [2, left[1]],
  [3, left[2]],
  [4, grid.locator('xpath=./div[2]')],
] });
const right = grid.locator('xpath=./div[2]');
const rgb = await s.box(right); const dzb = await s.box(cardOf('Danger zone'));
await s.snap('04-overview-right', { clip: { x: rgb.x, y: rgb.y, w: rgb.w, h: dzb.y + dzb.h - rgb.y }, pad: 20, marks: [
  [1, cardOf('Paperwork checklist')],
  [2, cardOf('FMCSA watch')],
  [3, cardOf('Company')],
  [4, cardOf('Brokers worked with')],
  [5, cardOf('Danger zone')],
] });
const rc = left[0];
const sb = await s.box(field(rc, 'Status')); const fb = await s.box(field(rc, 'Home base')); const rb = await s.box(rc);
await s.snap('05-status', { clip: { x: rb.x, y: rb.y, w: rb.w, h: fb.y + fb.h + 16 - rb.y }, marks: [
  [1, field(rc, 'Status')],
  [2, field(rc, 'Dispatch fee (%)')],
] });
void sb;

// Statements tab (wide, so the week buttons fit)
await page.setViewportSize({ width: 1700, height: 1300 }); await wait(300);
await page.getByRole('tab', { name: 'Statements' }).click(); await wait(900);
await hideDock(page);
const ws = s.card(page.getByText('Weekly statements', { exact: true }));
const pl = s.card(page.getByText('Carrier portal link', { exact: true }));
const wb = await s.box(ws); const t2 = await s.box(tabs); const plb = await s.box(pl); const r4 = await s.box(ws.locator('tbody tr').nth(4));
await s.snap('06-statements-tab', { clip: { x: wb.x - 12, y: t2.y - 12, w: plb.x + plb.w + 24 - wb.x, h: r4.y - t2.y + 12 }, marks: [
  [1, page.getByRole('tab', { name: 'Statements' })],
  [2, ws.locator('tbody tr').nth(1)],
  [3, { x: plb.x, y: plb.y, w: plb.w, h: Math.min(plb.h, r4.y - plb.y) }],
] });

// Documents tab
await page.setViewportSize({ width: 1280, height: 1500 }); await wait(300);
await page.getByRole('tab', { name: /Documents/ }).click(); await wait(800);
await hideDock(page);
const docs = s.card(page.getByText('Documents', { exact: true }).last());
const db = await s.box(docs); const t3 = await s.box(tabs); const m3 = await s.box(main);
await s.snap('07-documents-tab', { clip: { x: m3.x, y: t3.y - 12, w: m3.w, h: db.y + db.h + 12 - t3.y }, marks: [
  [1, page.getByRole('tab', { name: /Documents/ })],
  [2, page.getByRole('heading', { name: 'Dispatch agreement' }).locator('xpath=ancestor::section[1]')],
  [3, docs],
] });

// Loads tab
await page.getByRole('tab', { name: /Loads/ }).click(); await wait(800);
await hideDock(page);
const lh = s.card(page.getByText('Load history', { exact: true }));
const lb = await s.box(lh); const l6 = await s.box(lh.locator('tbody tr').nth(6)); const t4 = await s.box(tabs);
await s.snap('08-loads-tab', { clip: { x: lb.x - 12, y: t4.y - 12, w: lb.w + 24, h: l6.y - t4.y + 12 }, marks: [
  [1, page.getByRole('tab', { name: /Loads/ })],
  [2, lh.locator('tbody tr').first()],
  [3, lh.getByRole('button', { name: 'Add load' })],
] });

// Activity tab
await page.getByRole('tab', { name: 'Activity' }).click(); await wait(800);
const ac = s.card(page.getByText('Recent activity', { exact: true }));
const ab = await s.box(ac); const a8 = await s.box(ac.locator('li').nth(8)); const t5 = await s.box(tabs);
await s.snap('09-activity-tab', { clip: { x: ab.x - 12, y: t5.y - 12, w: ab.w + 24, h: a8.y - t5.y + 12 }, marks: [
  [1, page.getByRole('tab', { name: 'Activity' })],
  [2, ac.locator('li').first()],
] });

// Remove customer: the confirm window (not confirmed)
await page.setViewportSize({ width: 1280, height: 900 }); await wait(300);
await page.getByRole('tab', { name: 'Overview' }).click(); await wait(700);
await page.getByRole('button', { name: 'Remove customer' }).scrollIntoViewIfNeeded();
await page.getByRole('button', { name: 'Remove customer' }).click(); await wait(600);
const cd = page.getByRole('dialog').last();
await s.snap('10-remove-customer', { clip: cd, pad: 40, marks: [
  [1, cd.getByText(/will be moved to Archived/)],
  [2, cd.getByRole('button', { name: 'Remove' })],
] });
await cd.getByRole('button', { name: 'Cancel' }).click();
await s.close();
