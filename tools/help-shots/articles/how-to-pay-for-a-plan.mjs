// Help article "How to pay for a plan".
//   node tools/help-shots/articles/how-to-pay-for-a-plan.mjs <port> <raw dir> <path to your demo database copy>
// Plan prices and amounts are cropped out of every picture. The payment details on screen are fictional placeholders
// (account-demo-data.mjs base). The payment is reported to the local demo server only and confirmed by the demo script.
import { open } from '../lib.mjs';
import { data, rect, textRect, card, planCard, planBottom, noToasts, MAYA_TRIAL } from './account-util.mjs';
const [port, out, db] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
await data(db, 'base');
await data(db, 'ended', MAYA_TRIAL);

const s = await open({ port, out, email: MAYA_TRIAL, viewport: { width: 1240, height: 2400 } });
const { page } = s;
await s.go('/app/billing');
await s.snap('01-choose-a-plan', { clip: await rect(s, ...planBottom(page, 'Pro'), ...planBottom(page, 'Annual')), pad: 24, marks: [
  [1, planCard(page, 'Pro').getByRole('button', { name: 'Pay for Pro' })],
  [2, planCard(page, 'Annual').getByRole('button', { name: 'Pay for Annual' })],
] });

await page.setViewportSize({ width: 1240, height: 1100 });
await planCard(page, 'Pro').getByRole('button', { name: 'Pay for Pro' }).click();
const pay = page.getByRole('dialog');
await pay.getByText('1. Pay with one of these').waitFor();
await page.waitForTimeout(400);
const ref = pay.getByText('Reference (include it with the payment)').locator('xpath=..');
await s.snap('02-reference', { clip: ref, pad: 26, marks: [
  [null, ref.locator('p').nth(1)],
] });
const tabs = pay.getByRole('tablist');
const details = pay.locator('pre').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
await s.snap('03-payment-methods', { clip: await rect(s, pay.getByText('1. Pay with one of these'), tabs, details, pay.getByText(/^Demo details for the help pictures/)), pad: 18, marks: [
  [1, tabs],
  [2, pay.locator('pre')],
  [3, pay.getByRole('button', { name: 'Copy details' })],
] });
await pay.getByLabel('Transaction ID').fill('DEMO-TRANSFER-000123');
await pay.getByLabel('Note (optional)').fill('Sent by Maya Brooks on December 22');
const paid = pay.getByRole('button', { name: "I've paid" });
const later = pay.getByRole('button', { name: 'Later' });
const drop = pay.getByRole('button', { name: 'Cancel this payment' });
await s.snap('04-tell-us-you-paid', { clip: await rect(s, pay.getByText('2. Tell us you paid'), pay.getByLabel('Paid with'), pay.getByText(/^Your plan starts when we confirm/), drop, paid), pad: 22, marks: [
  [1, pay.getByLabel('Paid with')],
  [2, pay.getByLabel('Transaction ID')],
  [3, pay.getByLabel('Note (optional)')],
  [4, paid],
  [5, later],
  [6, drop],
] });

// Later: the page keeps the payment open
await later.click();
await s.go('/app/billing');   // the banner shows when the page loads again
const waiting = page.getByText(/^Waiting for your payment of/);
const reopen = page.getByRole('button', { name: 'Pay or report payment' });
{
  // From "Use reference" to the button: the amount at the start of the sentence is cropped out.
  const from = await textRect(waiting, 'Use reference');
  const to = await s.box(reopen);
  await s.snap('05-waiting-for-payment', { clip: { x: from.x - 3, y: to.y - 14, w: to.x + to.w - from.x + 17, h: to.h + 28 }, pad: 0, marks: [
    [1, waiting.locator('span.font-mono')],
    [2, reopen],
  ] });
}
await reopen.click();
await pay.getByLabel('Transaction ID').fill('DEMO-TRANSFER-000123');
await paid.click();
const review = page.getByText(/^Payment under review/);
await review.waitFor();
await noToasts(page);
{
  const from = await textRect(review, 'We confirm it usually within one business day.');
  const view = page.getByRole('button', { name: 'View', exact: true });
  const to = await s.box(view);
  await s.snap('06-under-review', { clip: { x: from.x - 3, y: to.y - 14, w: to.x + to.w - from.x + 17, h: to.h + 28 }, pad: 0, marks: [
    [1, { x: from.x + 4, y: from.y, w: from.w - 4, h: from.h }],
    [2, view],
  ] });
}

// The payment is confirmed (an administrator does this; here the demo script does)
await data(db, 'approve', MAYA_TRIAL);
await s.go('/app/billing');
await noToasts(page);
await page.getByRole('button', { name: 'Pay for the next period' }).waitFor();
await s.snap('07-plan-active', { clip: card(page, 'Current plan'), marks: [
  [1, card(page, 'Current plan').getByText('Active', { exact: true })],
  [2, page.getByText('Ends on').locator('xpath=..')],
  [3, page.getByRole('button', { name: 'Pay for the next period' })],
] });
await s.close();
