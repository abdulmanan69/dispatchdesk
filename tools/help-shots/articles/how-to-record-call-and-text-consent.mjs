// Help article: How to record consent to calls and texts. Demo data: _leadsB-seed.mjs (fictional hero carrier).
// Writes one consent record to the demo copy and revokes it again. Run _leadsB-seed.mjs first to start clean.
import { openB, HERO } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3], viewport: { width: 1120, height: 3400 } });
const { page } = s;
const main = page.locator('main');
const id = await s.carrierId(HERO.name);
await s.go(`/app/carriers/${id}`);
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const card = main.locator('section').filter({ has: page.locator('xpath=./header/h2[normalize-space()="Calls and texts consent"]') }).first();
await card.getByText('Not consented').waitFor();

await s.snap('01-consent-card', { clip: card, marks: [
  [1, card.getByText('Not consented', { exact: true })],
  [2, card.getByRole('button', { name: 'Record consent' })],
] });

await card.getByRole('button', { name: 'Record consent' }).click();
const dlg = page.getByRole('dialog', { name: 'Record consent to calls and texts' });
await dlg.waitFor();
const f = (label) => dlg.locator('label').filter({ hasText: new RegExp('^' + label + '( \\*)?$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await s.pick(f('Proof document').getByRole('combobox'), 'Signed text and call consent form.pdf');
await f('How consent was obtained').locator('textarea').fill('Ramon signed our paper consent form on Dec 21 and sent a photo of it. The form is saved under Documents.');
await dlg.getByText(/I agree|consent|agree/i).last().waitFor();
await page.waitForTimeout(900);
await s.snap('02-record-form', { clip: dlg, marks: [
  [1, [f('Phone number'), f('Person who agreed')]],
  [2, dlg.locator('fieldset')],
  [3, [f('Date given'), f('Proof document')]],
  [4, f('How consent was obtained')],
  [5, dlg.getByText('Wording stored with the record').locator('xpath=..')],
  [6, dlg.getByRole('button', { name: 'Record consent' })],
] });
await dlg.getByRole('button', { name: 'Record consent' }).click();
await card.getByText('Consented', { exact: true }).waitFor();
await page.waitForTimeout(1200);
await page.evaluate(() => document.querySelectorAll('[role=status],[role=alert]').forEach((e) => { if (/Consent recorded/.test(e.textContent)) e.style.display = 'none'; }));

await s.snap('03-consented', { clip: card, marks: [
  [1, card.getByText('Consented', { exact: true }).locator('xpath=..')],
  [2, card.locator('li').first()],
  [3, card.getByRole('link', { name: 'View proof' })],
  [4, card.getByRole('button', { name: 'Revoke' })],
] });
const h1 = main.getByRole('heading', { level: 1 });
const badge = main.getByText('Consent', { exact: true }).first();
// the header card sits on one row in a wide window
await page.setViewportSize({ width: 1440, height: 1200 }); await page.waitForTimeout(500);
await main.evaluate((el) => { el.scrollTop = 0; }); await page.evaluate(() => window.scrollTo(0, 0));
const head = h1.locator('xpath=ancestor::div[contains(@class,"rounded-2xl")][1]');
await s.snap('04-header-badge', { clip: head, pad: 12, marks: [[1, badge]] });
await page.setViewportSize({ width: 1120, height: 3400 }); await page.waitForTimeout(500);

await card.getByRole('button', { name: 'Revoke' }).click();
const rv = page.getByRole('dialog', { name: 'Revoke consent?' });
await rv.waitFor();
await rv.locator('textarea').fill('Ramon asked on a call to stop the texts.');
await page.waitForTimeout(300);
await s.snap('05-revoke', { clip: rv, pad: 40, marks: [
  [1, rv.locator('textarea')],
  [2, rv.getByRole('button', { name: 'Revoke' })],
] });
await rv.getByRole('button', { name: 'Revoke' }).click();
await card.getByText('Revoked', { exact: true }).first().waitFor();
await page.waitForTimeout(1200);
await page.evaluate(() => document.querySelectorAll('[role=status],[role=alert]').forEach((e) => { if (/Consent revoked/.test(e.textContent)) e.style.display = 'none'; }));
await s.snap('06-revoked', { clip: card, marks: [
  [1, card.getByText('Revoked', { exact: true }).first()],
  [2, card.getByText(/^Revoked .*stop the texts/)],
] });
await s.close();
