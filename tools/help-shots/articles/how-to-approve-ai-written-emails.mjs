// How to approve AI-written emails. Nothing is approved, rejected or sent: the script stops at each confirm window.
import { start } from './_outreach-lib.mjs';
const s = await start();
const { page, content, fit, blur, dialog, tall } = s;
const row = (text) => page.locator('tbody tr').filter({ hasText: text }).first();

await s.go('/app/email?tab=review');
await page.getByRole('button', { name: 'Review' }).first().waitFor();
await fit();
await s.snap('01-needs-approval-tab', { clip: content, marks: [
  [1, s.tab(/^Needs approval/)],
  [2, page.locator('tbody tr td:nth-child(5)').first().locator('xpath=ancestor::tbody[1]').locator('td:nth-child(5)').nth(0), { pad: 6 }],
  [3, row('RIVERBEND').getByRole('button', { name: 'Review' })],
] });

await tall(1150);
await row('RIVERBEND').getByRole('button', { name: 'Review' }).click();
let d = dialog();
await d.getByRole('button', { name: /Approve/ }).waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('02-review-email', { clip: d, marks: [
  [1, d.locator('dl')],
  [2, d.getByLabel('Subject')],
  [3, d.getByLabel('Message')],
  [4, d.getByRole('button', { name: 'Approve & send' })],
  [5, d.getByRole('button', { name: 'Reject' })],
] });
await d.getByRole('button', { name: 'Reject' }).click();
const cf = page.getByRole('dialog').filter({ hasText: 'Reject this email?' }).last();
await cf.waitFor();
await page.waitForTimeout(300);
await s.snap('03-reject', { clip: cf, marks: [
  [1, cf.getByText(/leaves the sequence/)],
  [2, cf.getByRole('button', { name: 'Reject' })],
] });
await cf.getByRole('button', { name: 'Cancel' }).click();
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await row('COPPER GATE').getByRole('button', { name: 'Review' }).click();
d = dialog();
await d.getByText(/^Held for your approval/).waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('04-check-figures', { clip: d, marks: [
  [1, d.getByText(/^Held for your approval/)],
  [2, d.getByLabel('Message')],
] });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await row('TRI-RIVER').getByRole('button', { name: 'Review' }).click();
d = dialog();
await d.getByText(/^AI could not write this email/).waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('05-needs-writing', { clip: d, marks: [
  [1, d.getByText(/^AI could not write this email/)],
  [2, d.getByLabel('Message')],
  [3, d.getByRole('button', { name: 'Approve & send' })],
] });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await row('BLUEBONNET').getByRole('button', { name: 'Review' }).click();
d = dialog();
await d.getByText(/sequence ended/).waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('06-sequence-ended', { clip: d, marks: [
  [1, d.getByText(/sequence ended/)],
  [2, d.getByRole('button', { name: 'Reject' })],
] });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await fit();
await row('RIVERBEND').getByRole('checkbox').check();
await row('COPPER GATE').getByRole('checkbox').check();
await page.waitForTimeout(200);
await s.snap('07-approve-selected', { clip: content, marks: [
  [1, [row('RIVERBEND').getByRole('checkbox'), row('COPPER GATE').getByRole('checkbox')]],
  [2, page.getByRole('button', { name: /^Approve selected/ })],
] });
await page.getByRole('button', { name: /^Approve selected/ }).click();
const ok = dialog();
await ok.getByText(/They go out in the background/).waitFor();
await page.waitForTimeout(300);
await s.snap('08-approve-selected-confirm', { clip: ok, marks: [
  [1, ok.getByRole('button', { name: 'Approve & send' })],
] });
await s.close();
