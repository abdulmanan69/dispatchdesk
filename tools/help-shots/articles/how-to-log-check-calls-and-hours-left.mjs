// Help article "How to log check calls and driver hours": screenshots from the batch demo copy b07 (fictional data).
//   node tools/help-shots/articles/how-to-log-check-calls-and-hours-left.mjs <port> <raw dir>
// The seed leaves the Magnolia Line trip without contact for longer than the reminder, so its check call is due.
import { openFleet, seed } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out, viewport: { width: 1360, height: 1000 } });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const p = s.panel;
const TRUCK = 'MAGNOLIA LINE FREIGHT INC';

// 1. Today: the reminder setting and the load whose check call is due.
await s.go('/app/today'); await s.settle(2500); await s.hideFloats();
const main = page.locator('main').first();
console.log('TODAY', (await main.innerText()).replace(/\n+/g, ' / ').slice(0, 1800));
const due = page.locator('li').filter({ hasText: /MAGNOLIA LINE/ }).filter({ has: btn('Log check call') }).first();
const sw = page.getByText('Check-call reminders').locator('xpath=ancestor::div[contains(@class,"flex-wrap")][1]');
const head = await page.getByRole('heading', { name: 'Today', exact: true }).boundingBox(); const dueB = await due.boundingBox(); const mainB = await main.boundingBox();
await s.snap('01-today-check-call-due', { clip: { x: mainB.x, y: head.y - 16, w: mainB.width, h: dueB.y + dueB.height + 24 - (head.y - 16) }, pad: 0, marks: [
  [1, sw],
  [2, due.locator('div.min-w-0.flex-1').first()],
  [3, btn('Log check call', due)],
] });

// 2. The same on the Fleet map.
await page.setViewportSize({ width: 1360, height: 1750 });
await s.go('/app/fleet'); await s.settle(3500); await s.hideFloats();
await s.row(TRUCK).click(); await s.settle(3000);
console.log('PANEL', (await p.innerText()).replace(/\n+/g, ' / ').slice(0, 1500));
const pb = await p.boundingBox();
const ccBox = p.getByText('Check call due').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
const hoursBox = p.getByText('Hours left', { exact: true }).locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
const clipPanel = async () => { const a = await p.getByRole('tablist').boundingBox(); const b = await hoursBox.boundingBox(); return { x: pb.x, y: a.y - 12, w: pb.width, h: b.y + b.height + 18 - (a.y - 12) }; };
await s.snap('02-check-call-due-on-the-map', { clip: await clipPanel(), pad: 14, marks: [
  [1, ccBox.locator('span.min-w-0').first()],
  [2, btn('Log check call', ccBox)],
] });

// 3. The check call window, filled in.
await btn('Log check call', ccBox).click();
const dlg = page.getByRole('dialog'); await dlg.waitFor(); await page.waitForTimeout(500);
await dlg.getByLabel('What the driver said').fill('Rolling on I-20 east of Birmingham. Light rain, no issues. Fuel stop in Oxford, then straight to the receiver.');
const where = dlg.getByLabel('Where the truck is');
await where.fill('Oxford'); await page.waitForTimeout(1200);
await page.getByRole('option', { name: 'Oxford, AL', exact: true }).click(); await page.waitForTimeout(500);
await dlg.getByLabel('Drive (11 h)').fill('5:30');
await dlg.getByLabel('Shift (14 h)').fill('7:00');
await dlg.getByLabel('Cycle (70 h)').fill('38');
await page.waitForTimeout(300);
await s.snap('03-check-call-window', { clip: dlg, pad: 20, marks: [
  [1, dlg.getByLabel('What the driver said')],
  [2, [where, dlg.getByText('Optional. Moves the truck on the map.')]],
  [3, [dlg.getByLabel('Drive (11 h)'), dlg.getByLabel('Cycle (70 h)'), dlg.getByText('Drive (11 h)')]],
  [4, btn('Log check call', dlg)],
] });

// 4. After saving: last contact, hours left and the note in Updates.
await btn('Log check call', dlg).click();
await page.getByText('Check call logged').waitFor({ timeout: 15000 }).catch(() => console.log('no toast seen'));
await s.settle(3500);
await page.getByText('Check call logged').waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
console.log('AFTER', (await p.innerText()).replace(/\n+/g, ' / ').slice(0, 1500));
const lastBox = p.getByText('Last contact').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
await s.snap('04-after-the-check-call', { clip: await clipPanel(), pad: 14, marks: [
  [1, lastBox.locator('span.min-w-0').first()],
  [2, hoursBox],
] });

// 5. Hours left on their own.
await btn('Update', hoursBox).click(); await page.waitForTimeout(400);
await hoursBox.getByLabel('Drive hours left').fill('4:45');
await hoursBox.getByLabel('Shift hours left').fill('6:15');
await page.waitForTimeout(300);
const hb = await hoursBox.boundingBox();
await s.snap('05-update-hours-left', { clip: { x: pb.x, y: hb.y - 14, w: pb.width, h: hb.height + 28 }, pad: 14, marks: [
  [1, [hoursBox.getByLabel('Drive hours left'), hoursBox.getByLabel('Cycle hours left')]],
  [2, btn('Save', hoursBox)],
] });
await btn('Cancel', hoursBox).click(); await page.waitForTimeout(300);

// 6. The check call in Updates.
await p.getByRole('tab', { name: 'Updates' }).click(); await page.waitForTimeout(900);
console.log('UPDATES', (await p.innerText()).replace(/\n+/g, ' / ').slice(0, 1200));
const first = p.getByText(/Rolling on I-20/).first();
const fb = await first.boundingBox(); const tb = await p.getByRole('tablist').boundingBox();
await s.snap('06-check-call-in-updates', { clip: { x: pb.x, y: tb.y - 12, w: pb.width, h: Math.min(420, fb.y + fb.height + 120 - (tb.y - 12)) }, pad: 14, marks: [
  [1, first.locator('xpath=ancestor::li[1]')],
] });
await s.close();
