// Help article "How to use the free trial".
//   node tools/help-shots/articles/how-to-use-the-free-trial.mjs <port> <raw dir> <path to your demo database copy>
// One demo user has a running trial, a spare demo user has a trial that ended (both set by account-demo-data.mjs).
// Plan prices are kept out of every picture. The carrier typed in the last part is fictional and is never saved:
// the server refuses the write because the trial ended.
import { open } from '../lib.mjs';
import { data, rect, card, planCard, planBottom, noToasts, MAYA_TRIAL, MAYA_ENDED } from './account-util.mjs';
const [port, out, db] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
await data(db, 'base');
await data(db, 'trial', MAYA_TRIAL);
await data(db, 'ended', MAYA_ENDED);

let s = await open({ port, out, email: MAYA_TRIAL, viewport: { width: 1400, height: 760 } });
let page = s.page;
const hide = () => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' }).catch(() => {});
await s.go('/app');
await hide();
const chip = () => page.locator('a[href="/app/billing"]').filter({ hasText: /Free trial ·|Trial ended/ }).first();
await chip().scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await s.snap('01-trial-running', { marks: [
  [1, page.getByText(/^Free trial: \d+ days? left/)],
  [2, page.getByRole('link', { name: 'See plans' })],
  [3, chip()],
] });
await s.go('/app/billing');
await s.snap('02-trial-on-billing', { clip: card(page, 'Current plan'), marks: [
  [1, card(page, 'Current plan').getByText('Pro', { exact: true })],
  [2, page.getByText(/^Free trial with Pro features/)],
] });
await s.close();

s = await open({ port, out, email: MAYA_ENDED, viewport: { width: 1400, height: 760 } });
page = s.page;
await s.go('/app/carriers');
await hide();
await chip().scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await s.snap('03-trial-ended', { marks: [
  [1, page.getByText(/^Your free trial has ended/)],
  [2, page.getByRole('link', { name: 'Choose a plan' }).first()],
  [3, chip()],
] });

// A write is refused
const main = page.locator('main');
await main.getByRole('button', { name: 'Add carrier', exact: true }).click();
const dlg = page.getByRole('dialog', { name: 'Add carrier' });
await dlg.waitFor();
const f = (label) => dlg.locator('label').filter({ hasText: new RegExp('^' + label + '( \\*)?$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await f('Company name').locator('input').fill('Brazos Bend Freight LLC');
await f('Phone').locator('input').fill('(979) 555-0188');
await dlg.getByRole('button', { name: 'Add carrier' }).click();
const toast = page.getByText(/^Your free trial has ended\. Choose a plan under Billing/).first();
await toast.waitFor();
await page.waitForTimeout(400);
const db0 = await dlg.boundingBox();
await s.snap('04-write-refused', { clip: { x: db0.x, y: db0.y, w: db0.width, h: 300 }, marks: [
  [1, dlg.getByRole('alert')],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await noToasts(page);

await s.go('/app/billing');
await page.setViewportSize({ width: 1240, height: 2400 });
await page.waitForTimeout(400);
await s.snap('05-ended-on-billing', { clip: card(page, 'Current plan'), marks: [
  [1, page.getByText(/^Your free trial ended on/)],
] });
await s.snap('06-choose-a-plan', { clip: await rect(s, ...planBottom(page, 'Pro'), ...planBottom(page, 'Annual')), pad: 24, marks: [
  [1, planCard(page, 'Pro').getByRole('button', { name: 'Pay for Pro' })],
  [2, planCard(page, 'Annual').getByRole('button', { name: 'Pay for Annual' })],
] });
await s.close();
