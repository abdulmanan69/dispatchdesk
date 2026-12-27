// Help article "How to manage your plan and billing".
//   node tools/help-shots/articles/plans-and-billing.mjs <port> <raw dir> <path to your demo database copy>
// Plan prices are cropped out of every picture (they are database values). Payment details are fictional placeholders.
import { open } from '../lib.mjs';
import { data, rect, card, planCard, planTop, planBottom, settle, noToasts, MAYA_TRIAL } from './account-util.mjs';
const [port, out, db] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
await data(db, 'base');
await data(db, 'code');
await data(db, 'trial', MAYA_TRIAL);

const s = await open({ port, out, email: MAYA_TRIAL, viewport: { width: 1400, height: 1700 } });
const { page } = s;
const nav = (name) => page.getByRole('navigation').getByRole('link', { name, exact: true });
const meter = (n) => page.getByRole('progressbar', { name: n, exact: true }).locator('xpath=..');
const plansH = page.getByRole('heading', { name: 'Plans', exact: true });

// ── Free trial running
await s.go('/app/billing');
// A short window: the plan cards with their prices stay below the fold.
await page.setViewportSize({ width: 1400, height: 700 });
await nav('Billing').scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await s.snap('01-open-billing', { marks: [
  [1, nav('Billing')],
  [2, card(page, 'Current plan')],
  [3, card(page, 'Usage')],
] });
await page.setViewportSize({ width: 1400, height: 1700 });
await page.waitForTimeout(300);
await s.snap('02-current-plan-trial', { clip: card(page, 'Current plan'), marks: [
  [1, card(page, 'Current plan').getByText('Pro', { exact: true })],
  [2, page.getByText(/^Free trial with Pro features/)],
] });
await s.snap('03-usage', { clip: card(page, 'Usage'), marks: [
  [1, meter('Carrier records')],
  [2, [meter('Emails sent today'), meter('FMCSA leads saved today')]],
  [3, meter('File storage')],
  [4, page.getByText(/^Daily and monthly limits reset/)],
] });
const seats = page.getByRole('spinbutton');
const price = (name) => planCard(page, name).locator('div.items-baseline');
const manualNote = page.getByText(/^Plans are paid manually by/);
// Two plan cards per row at this width, so the names and the feature lists line up and every price can be cropped out.
await page.setViewportSize({ width: 1240, height: 2400 });
await page.waitForTimeout(400);
{
  const top = await rect(s, plansH, seats, ...planTop(page, 'Pro'), ...planTop(page, 'Annual'));
  const cut = Math.min((await s.box(price('Pro'))).y, (await s.box(price('Annual'))).y) - 10;
  await s.snap('04-plans', { clip: { x: top.x - 28, y: top.y - 16, w: top.w + 56, h: cut - top.y + 16 }, pad: 0, marks: [
    [1, planTop(page, 'Pro')],
    [2, planTop(page, 'Annual')],
    [3, [page.getByText('Team seats'), seats]],
  ] });
}
await s.snap('11-teams-plan', { clip: await rect(s, ...planBottom(page, 'Teams'), manualNote), pad: 24, marks: [
  [1, planCard(page, 'Teams').locator('ul li').last()],
  [2, planCard(page, 'Teams').getByRole('button', { name: 'Pay for Teams' })],
  [3, manualNote],
] });
await page.setViewportSize({ width: 1400, height: 1700 });
await page.waitForTimeout(400);

// ── Redeem a code
const code = page.getByRole('textbox', { name: 'Plan code' });
await code.fill('DEMO-3-MONTHS');
await s.snap('06-have-a-code', { clip: card(page, 'Have a code?'), marks: [
  [1, code],
  [2, page.getByRole('button', { name: 'Redeem' })],
] });
await page.getByRole('button', { name: 'Redeem' }).click();
const welcome = page.getByRole('dialog');
await welcome.getByRole('button', { name: 'Start using Pro' }).waitFor();
await page.waitForTimeout(2800);   // the confetti is gone
await s.snap('07-welcome', { clip: await rect(s, welcome, welcome.getByRole('button', { name: 'Start using Pro' })), pad: 0, marks: [
  [1, welcome.getByText(/No payment needed/)],
  [2, welcome.getByText('Now unlocked').locator('xpath=..')],
  [3, welcome.getByRole('button', { name: 'Start using Pro' })],
] });
await welcome.getByRole('button', { name: 'Start using Pro' }).click();
await settle(page, 600);
const given = page.getByText(/^Given to you by an administrator/);
await given.waitFor();
await s.snap('08-plan-from-a-code', { clip: await rect(s, card(page, 'Current plan').getByRole('heading', { name: 'Current plan' }), given), pad: 12, marks: [
  [1, card(page, 'Current plan').getByText('Active', { exact: true })],
  [2, page.getByText('Ends on').locator('xpath=..')],
  [3, given],
] });

// ── A plan that was paid for: pay (the steps are in "How to pay for a plan"), then the payment is confirmed
await data(db, 'ended', MAYA_TRIAL);
await s.go('/app/billing');
await planCard(page, 'Pro').getByRole('button', { name: 'Pay for Pro' }).click();
const pay = page.getByRole('dialog');
await pay.getByLabel('Transaction ID').fill('DEMO-TRANSFER-000123');
await pay.getByRole('button', { name: "I've paid" }).click();
await page.getByText(/^Payment under review/).waitFor();
await data(db, 'approve', MAYA_TRIAL);
await s.go('/app/billing');
await noToasts(page);
const next = page.getByRole('button', { name: 'Pay for the next period' });
await next.waitFor();
await s.snap('09-paid-plan', { clip: card(page, 'Current plan'), marks: [
  [1, page.getByText('Ends on').locator('xpath=..')],
  [2, page.getByText(/^Paid manually/)],
  [3, next],
] });
const hist = card(page, 'Payment history');
await hist.scrollIntoViewIfNeeded();
const th = (n) => hist.getByRole('columnheader', { name: n, exact: true });
const row = hist.locator('tbody tr').first();
// Date, Description and Period only: the Amount column is cropped out.
await s.snap('10-payment-history', { clip: await rect(s, hist.getByRole('heading', { name: 'Payment history' }), th('Date'), th('Period'), row.locator('td').nth(0), row.locator('td').nth(2)), pad: 20, marks: [
  [1, row.locator('td').nth(1)],
  [2, row.locator('td').nth(2)],
] });
// On a paid Pro plan (a free trial marks no card): the Pro card says "Current plan" and Annual can still be paid for.
// A paid account also lists the Free card, so the window is wide enough for all four cards in one row.
await page.setViewportSize({ width: 1500, height: 2400 });
await page.waitForTimeout(400);
await s.snap('05-plan-features-and-buttons', { clip: await rect(s, ...planBottom(page, 'Pro'), ...planBottom(page, 'Annual')), pad: 24, marks: [
  [1, planCard(page, 'Pro').locator('ul')],
  [2, planCard(page, 'Pro').getByRole('button', { name: 'Current plan' })],
  [3, planCard(page, 'Annual').getByRole('button', { name: 'Pay for Annual' })],
] });
await s.close();
