// Screenshots for /help/how-to-use-today. Demo workspace maya.11 (run _dispatchA-prep.mjs on the copy first).
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test' });
const { page } = s;
const main = page.locator('main');
const nav = (n) => page.locator('aside a, nav a').filter({ hasText: new RegExp(`^\\s*${n}\\s*\\d*\\s*$`) }).first();
const group = (t) => page.locator('section, div').filter({ has: page.getByRole('heading', { name: new RegExp(`^${t}`) }) }).last();
const row = (t) => page.locator('li', { hasText: t }).first();
const btn = (r, n) => r.getByRole('button', { name: n }).or(r.getByRole('link', { name: n })).first();
const tab = (n) => page.getByRole('tab', { name: new RegExp(`^${n}`) }).or(page.getByRole('button', { name: new RegExp(`^${n}\\s*\\d`) })).first();
const hideFloat = () => page.addStyleTag({ content: '.fixed.bottom-4, .fixed.bottom-6, [class*="bottom-"][class*="right-"].fixed { visibility: hidden !important; }' });

await s.go('/app/today', { wait: 1500 });
await hideFloat();
await nav('Today').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
const setting = s.card(page.getByText('Check-call reminders'));
await s.snap('01-today-page', { marks: [
  [1, nav('Today')],
  [2, setting],
  [3, page.getByRole('tablist').or(tab('Everything').locator('xpath=..')).first()],
  [4, page.getByRole('heading', { name: /^Needs action now/ })],
  [5, page.getByRole('button', { name: 'Refresh' })],
] });

// the reminder setting with its list open
const every = page.getByRole('combobox', { name: 'Hours between check calls' });
await every.click(); await page.waitForTimeout(300);
const sb = await s.box(setting); const lb = await s.box(page.getByRole('listbox'));
await s.snap('02-check-call-reminders', { clip: { x: sb.x, y: sb.y, w: sb.w, h: lb.y + lb.h - sb.y }, marks: [
  [1, page.getByRole('switch').first()],
  [2, every],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(200);

// the urgent group: badges and row buttons
const urgent = s.card(page.getByRole('heading', { name: /^Needs action now/ }));
const delivery = row('Delivery in Houston, TX');
const dock = row('Detention running at pickup');
await s.snap('03-needs-action-now', { clip: urgent, marks: [
  [1, delivery.getByText('At risk')],
  [2, btn(delivery, 'Call')],
  [3, btn(delivery, 'Log check call')],
  [4, btn(delivery, 'Tracking link')],
  [5, btn(delivery, 'Map')],
] });

// check call window
const cc = row('Check call due');
await s.snap('04-check-call-row', { clip: cc, pad: 14, marks: [[1, btn(cc, 'Log check call')]] });
await btn(cc, 'Log check call').click();
const dlg = page.getByRole('dialog');
await dlg.waitFor(); await page.waitForTimeout(400);
await dlg.getByLabel('What the driver said').fill('Rolling on I-45, about 2 hours out. No issues.');
await dlg.getByLabel('Drive (11 h)').fill('6:30');
await dlg.getByLabel('Shift (14 h)').fill('8:00');
await dlg.getByLabel('Cycle (70 h)').fill('41');
const where = dlg.getByLabel('Where the truck is');
await where.fill('Huntsville, TX'); await page.waitForTimeout(1500);
const opt = page.getByRole('option').first();
if (await opt.count()) { await opt.click(); await page.waitForTimeout(300); }
console.log('place value:', await where.inputValue());
await page.mouse.move(5, 5);
await s.snap('05-check-call-window', { clip: dlg, marks: [
  [1, dlg.getByLabel('What the driver said')],
  [2, where],
  [3, [dlg.getByLabel('Drive (11 h)'), dlg.getByLabel('Cycle (70 h)')]],
  [4, dlg.getByRole('button', { name: 'Log check call' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(300);

// tracking link for the broker
await btn(delivery, 'Tracking link').click();
await dlg.waitFor(); await page.waitForTimeout(400);
await s.snap('06-tracking-link', { clip: dlg, marks: [
  [1, dlg.getByLabel('Who it is for')],
  [2, dlg.getByRole('combobox').first()],
  [3, dlg.getByRole('switch')],
  [4, dlg.getByRole('button', { name: 'Create link' })],
] });
await dlg.getByRole('button', { name: 'Create link' }).click();
await dlg.getByRole('button', { name: 'Copy message' }).waitFor(); await page.waitForTimeout(500);
console.log('link:', await dlg.locator('code').innerText());
await s.snap('07-tracking-link-created', { clip: dlg, marks: [
  [1, dlg.getByRole('button', { name: 'Copy', exact: true })],
  [2, [dlg.getByRole('button', { name: 'Email from my mailbox' }), dlg.getByRole('button', { name: 'Copy message' })]],
  [3, dlg.getByRole('button', { name: 'Turn off' }).first()],
  [4, [dlg.getByRole('button', { name: 'New link' }), dlg.getByRole('button', { name: 'Done' })]],
] });
await dlg.getByRole('button', { name: 'Done' }).click(); await page.waitForTimeout(300);

// one list: At the dock
await tab('At the dock').click(); await page.waitForTimeout(400);
const tabs = tab('Everything').locator('xpath=..');
const tb = await s.box(tabs); const db = await s.box(s.card(page.getByRole('heading', { name: /^Needs action now/ })));
await s.snap('08-at-the-dock', { clip: { x: tb.x, y: tb.y, w: tb.w, h: db.y + db.h - tb.y }, marks: [
  [1, tab('At the dock')],
  [2, btn(row('Detention running at pickup'), 'Stop times')],
] });
await tab('Everything').click(); await page.waitForTimeout(400);

// the Today group: follow-ups and empty trucks
const today = s.card(page.getByRole('heading', { name: /^Today\s*\d/ }));
const fu = row('Send the rate sheet to Stone Creek');
const empty = row('needs a load');
await today.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await page.setViewportSize({ width: 1120, height: 1300 }); await page.waitForTimeout(300);
await today.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await s.snap('09-today-group', { clip: today, marks: [
  [1, fu.getByText('Overdue', { exact: true })],
  [2, btn(fu, 'Open')],
  [3, btn(empty, 'Post truck')],
  [4, row('Pickup in Savannah, GA').getByText('On time')],
] });

// coming up and paperwork
const later = s.card(page.getByRole('heading', { name: /^Coming up and paperwork/ }));
await later.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await s.snap('10-coming-up-and-paperwork', { clip: later, marks: [
  [1, btn(row('POD missing'), 'Add POD')],
  [2, btn(row('COI expires soon'), 'Open')],
  [3, btn(row('No signed agreement on file'), 'Open')],
] });
await page.setViewportSize({ width: 1120, height: 860 });

// overdue invoices
await page.evaluate(() => { document.querySelector('main').scrollTop = 0; window.scrollTo(0, 0); });
const tabsBox = tab('Everything').locator('xpath=..');
await tabsBox.evaluate((el) => { el.scrollLeft = el.scrollWidth; }); await page.waitForTimeout(200);
await tab('Overdue invoices').click(); await page.waitForTimeout(400);
const tb2 = await s.box(tabsBox); const ib = await s.box(s.card(page.getByRole('heading', { name: /^Needs action now/ })));
await s.snap('11-overdue-invoices', { clip: { x: tb2.x, y: tb2.y, w: tb2.w, h: ib.y + ib.h - tb2.y }, marks: [
  [1, tab('Overdue invoices')],
  [2, btn(row('Invoice #1017 overdue'), 'Open invoice')],
] });
await s.close();
