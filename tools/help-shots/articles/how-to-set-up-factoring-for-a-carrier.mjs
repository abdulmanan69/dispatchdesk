import { open } from '../lib.mjs';
import { dialog, field, openCustomer, apiCall } from './_salesb.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
const NAME = 'Northgate Freight Funding';
await openCustomer(s);
// Start clean so the script can run again: no factoring on the customer, no company left from an earlier run.
const custId = page.url().split('/').pop();
await apiCall(page, 'PATCH', `/api/customers/${custId}`, { factoringCompanyId: null, factoringClientNo: null, factoringAdvancePct: null, factoringFeePct: null, factoringRecourse: null });
for (const c of (await apiCall(page, 'GET', '/api/factoring-companies')).items) if (c.name === NAME) await apiCall(page, 'DELETE', `/api/factoring-companies/${c.id}`);
// No notice of assignment on file yet, so the card shows "No NOA uploaded" and the Open Documents link.
const carrierId = (await apiCall(page, 'GET', `/api/customers/${custId}`)).customer.carrier.id;
for (const d of (await apiCall(page, 'GET', `/api/documents?carrierId=${carrierId}`)).items) if (d.type === 'noa' || /notice of assignment/i.test(`${d.type} ${d.typeLabel || ''} ${d.filename || d.name || ''}`)) await apiCall(page, 'DELETE', `/api/documents/${d.id}`);
await openCustomer(s);
await page.setViewportSize({ width: 1120, height: 2400 }); await page.waitForTimeout(400);
const card = s.card(page.getByText('Factoring', { exact: true }).first());
await card.scrollIntoViewIfNeeded();
await s.snap('01-factoring-card', { clip: card, marks: [
  [1, card.getByText('Does not factor', { exact: true }).first()],
  [2, field(card, 'Factoring company')],
  [3, card.getByRole('button', { name: 'Add factoring company' })],
] });
await card.getByRole('button', { name: 'Add factoring company' }).click();
const md = dialog(page, 'Add factoring company');
await md.getByLabel('Name').fill(NAME);
await md.getByLabel('Submission email').fill('invoices@northgatefunding.test');
await md.getByLabel('Remit-to address').fill('PO Box 4410\nShreveport, LA 71101');
await md.getByLabel('Phone').fill('(318) 555-0177');
await md.getByLabel('Website').fill('https://northgatefunding.test');
await md.getByLabel('Notes').fill('Send invoice, rate con and signed BOL in one email.');
await s.snap('02-add-company', { clip: md, marks: [
  [1, field(md, 'Name')],
  [2, field(md, 'Submission email')],
  [3, field(md, 'Remit-to address')],
  [4, [field(md, 'Phone'), field(md, 'Website')]],
  [5, md.getByRole('button', { name: 'Save', exact: true })],
] });
await md.getByRole('button', { name: 'Save', exact: true }).click();
await page.getByText('Factoring company added').first().waitFor();
await card.getByLabel('Client number').fill('NF-20418');
await s.pick(card.getByLabel('Recourse'), 'Non-recourse');
await card.getByLabel('Advance (%)').fill('92');
await card.getByLabel('Factoring fee (%)').fill('3');
await page.waitForTimeout(4500);
await s.snap('03-terms', { clip: card, marks: [
  [1, card.locator('dl').first()],
  [2, [field(card, 'Client number'), field(card, 'Recourse')]],
  [3, [field(card, 'Advance (%)'), card.getByText('On a $2,000 invoice')]],
  [4, card.getByText('Notice of assignment').locator('xpath=..')],
  [5, card.getByRole('button', { name: 'Save factoring' })],
] });
await card.getByRole('button', { name: 'Save factoring' }).click();
await page.getByText('Factoring saved').first().waitFor();
await page.waitForTimeout(4500);
const cb = await s.box(card); const fb = await s.box(field(card, 'Client number'));
await s.snap('04-saved', { clip: { x: cb.x, y: cb.y, w: cb.w, h: fb.y - cb.y - 6 }, marks: [
  [1, card.getByText(NAME).first()],
  [2, card.getByRole('button', { name: 'Edit company' })],
] });
await s.close();
