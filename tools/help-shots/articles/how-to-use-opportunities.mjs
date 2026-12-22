import { open } from '../lib.mjs';
import { MAILBOX, row, dialog, field, tall, hideDock } from './_salesb.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], fixtures: MAILBOX });
const { page } = s;
const main = page.locator('main');

await s.go('/app/opportunities');
await hideDock(page);
await s.snap('01-opportunities-page', { clip: main, marks: [
  [1, page.getByRole('button', { name: 'New opportunity' })],
  [2, page.getByText('Active opportunities').locator('xpath=ancestor::div[contains(@class,"grid-cols-2")][1]')],
  [3, page.getByRole('tablist').first()],
  [4, [page.getByLabel('Search opportunities'), page.getByLabel('Sort')]],
  [5, row(page, 'STONE CREEK')],
] });

// New opportunity
await page.getByRole('button', { name: 'New opportunity' }).click();
const nd = dialog(page, 'New opportunity');
await nd.getByRole('combobox').first().fill('summit');
await page.waitForTimeout(900);
await page.getByRole('option').filter({ hasText: 'SUMMIT VIEW' }).first().locator('button').click();
await nd.getByLabel('Estimated monthly value ($)').fill('2100');
await nd.getByLabel('Dispatch fee (%)').fill('8');
await nd.getByLabel('Probability (%)').fill('40');
const d = new Date(Date.now() + 2 * 864e5); const pad = (n) => String(n).padStart(2, '0');
await nd.getByLabel('Next follow-up').fill(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T10:00`);
await nd.getByLabel('Notes').fill('Omar runs 4 dry vans out of Knoxville. Wants Southeast lanes.');
await page.waitForTimeout(300);
await s.snap('02-new-opportunity', { clip: nd, marks: [
  [1, field(nd, 'Carrier')],
  [2, [nd.getByLabel('Estimated monthly value ($)'), nd.getByLabel('Dispatch fee (%)')]],
  [3, nd.getByLabel('Probability (%)')],
  [4, field(nd, 'Next follow-up')],
  [5, nd.getByRole('button', { name: 'Create opportunity' })],
] });
await nd.getByRole('button', { name: 'Cancel' }).click();

// Detail
await row(page, 'BLUEBONNET').click();
const od = dialog(page, 'BLUEBONNET FREIGHTWAYS');
await od.getByText('Contact history').waitFor();
await tall(page, 1500, async () => {
  await s.snap('03-opportunity-detail', { clip: od, marks: [
    [1, od.getByRole('link', { name: 'Carrier profile' })],
    [2, od.getByRole('button', { name: 'Send agreement to sign' })],
    [3, od.getByRole('button', { name: 'Request onboarding documents' })],
    [4, field(od, 'Stage')],
    [5, [od.getByLabel('Estimated monthly value ($)'), od.getByLabel('Notes')]],
    [6, od.getByText('Contact history').locator('xpath=..')],
  ] });
  await s.snap('04-opportunity-buttons', { clip: od.getByRole('button', { name: 'Save', exact: true }).locator('xpath=..'), pad: 24, marks: [
    [1, od.getByRole('button', { name: 'Remove' })],
    [2, od.getByRole('button', { name: 'Mark lost' })],
    [3, od.getByRole('button', { name: 'Save', exact: true })],
    [4, od.getByRole('button', { name: 'Convert to customer' })],
  ] });
});

// Mark lost
if (!(await od.isVisible())) { await row(page, 'BLUEBONNET').click(); await od.getByText('Contact history').waitFor(); }
await od.getByRole('button', { name: 'Mark lost' }).click();
const ld = dialog(page, 'Mark opportunity lost');
await ld.locator('input').first().fill('Rate or fee too high');
await ld.getByText('Mark opportunity lost').click();
await page.waitForTimeout(300);
await s.snap('05-mark-lost', { clip: ld, pad: 40, marks: [
  [1, field(ld, 'Reason')],
  [2, ld.getByText('Also archive this carrier')],
  [3, ld.getByRole('button', { name: 'Mark lost' })],
] });
await ld.getByRole('button', { name: 'Cancel' }).click();

// Request onboarding documents (the email is not sent)
await od.getByRole('button', { name: 'Request onboarding documents' }).click();
await page.waitForTimeout(900);
const cd = page.getByRole('dialog').last();
await tall(page, 1300, async () => {
  await s.snap('06-request-documents', { clip: cd, marks: [
    [1, cd.locator('textarea').first()],
    [2, cd.getByRole('button', { name: /^Send/ }).first()],
  ] });
});
await s.close();
