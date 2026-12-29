// Help article "How to use your partner link and track commission".
//   node tools/help-shots/articles/how-to-use-the-partner-program.mjs <port> <raw dir> <path to your demo database copy>
// The partner, the sign-ups and every amount are fictional demo rows (account-demo-data.mjs partner). The sentence
// with the commission rate is kept out of the pictures: the rate is set per partner.
import { open } from '../lib.mjs';
import { data, rect, card, MAYA_PARTNER } from './account-util.mjs';
const [port, out, db] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
await data(db, 'partner', MAYA_PARTNER);

const s = await open({ port, out, email: MAYA_PARTNER, viewport: { width: 1400, height: 2200 } });
const { page } = s;
await s.go('/app/billing');
const pc = card(page, 'Partner program');
await pc.scrollIntoViewIfNeeded();
await s.snap('01-open-partner-page', { clip: pc, pad: 20, marks: [
  [1, pc.getByRole('link', { name: 'Open partner page' })],
] });
await pc.getByRole('link', { name: 'Open partner page' }).click();
await page.getByRole('heading', { name: 'Your link' }).waitFor();
await page.waitForTimeout(600);
const lc = card(page, 'Your link');
const code = lc.locator('code');
const copy = lc.getByRole('button', { name: 'Copy link' });
const pick = lc.getByRole('group', { name: 'Page the link opens' });
const r2 = await rect(s, page.getByRole('heading', { name: 'Partner program', level: 1 }), lc.getByRole('heading'), pick, code, copy);
await s.snap('02-your-link', { clip: { x: r2.x - 22, y: r2.y - 16, w: r2.w + 44, h: r2.h + 24 }, pad: 0, marks: [
  [1, pick],
  [2, code],
  [3, copy],
] });
const stat = (label) => page.getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"rounded")][1]');
await s.snap('03-numbers', { clip: await rect(s, stat('Link clicks'), stat('Waiting to be paid')), pad: 20, marks: [
  [1, stat('Link clicks')],
  [2, stat('Sign-ups')],
  [3, stat('Commission earned')],
  [4, stat('Waiting to be paid')],
] });
// The progress card only: the card beside it names the commission rate, which is set per partner.
const pg = card(page, 'Your progress');
await s.snap('06-progress', { clip: pg, pad: 18, marks: [
  [1, pg.getByText('Opened your link', { exact: true })],
  [2, pg.getByText('Signed up', { exact: true })],
  [3, pg.getByText('Paid', { exact: true })],
] });
const pp = card(page, 'People you referred');
await s.snap('07-people', { clip: pp, pad: 18, marks: [
  [1, pp.getByRole('tablist')],
  [2, pp.getByRole('columnheader', { name: 'Status' })],
  [3, pp.getByRole('columnheader', { name: 'They paid' })],
  [4, pp.getByRole('columnheader', { name: 'Your commission' })],
] });
const bm = card(page, 'By month');
await s.snap('04-by-month', { clip: bm, pad: 18, marks: [
  [1, bm.getByRole('columnheader', { name: 'Sign-ups' })],
  [2, bm.getByRole('columnheader', { name: 'Customers paid' })],
  [3, bm.getByRole('columnheader', { name: 'Your commission' })],
] });
const po = card(page, 'Payouts');
await s.snap('05-payouts', { clip: po, pad: 18, marks: [
  [null, po.locator('li').first()],
] });
// A document to sign. It is added last: the Documents card sits above the link card and would move the pictures above.
await data(db, 'partner-doc', MAYA_PARTNER);
await page.setViewportSize({ width: 1400, height: 900 });
await s.go('/app/partner');
await page.getByRole('button', { name: /^Read and sign/ }).click();
const dlg = page.getByRole('dialog');
await dlg.getByRole('document').waitFor();
await dlg.getByLabel(/Your full name/).fill('Maya Brooks');
await dlg.getByLabel('I have read this document and I agree to it.').check();
await page.waitForTimeout(400);
await s.snap('08-sign-document', { clip: dlg, pad: 14, marks: [
  [1, dlg.getByRole('document')],
  [2, dlg.getByLabel(/Your full name/)],
  [3, dlg.getByText('I have read this document and I agree to it.')],
  [4, dlg.getByRole('button', { name: 'Sign', exact: true })],
] });
await s.close();
