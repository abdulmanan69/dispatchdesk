// Screenshots for /help/how-to-add-your-logo-to-invoices. Demo workspace maya.14. The logo is a small fictional
// image (assets/northline-logo.png) uploaded to the demo copy through the Settings page.
//   node tools/help-shots/articles/how-to-add-your-logo-to-invoices.mjs <port> "<raw dir>"
import { open } from '../lib.mjs';

const LOGO = 'D:/dispatch/tools/help-shots/articles/assets/northline-logo.png';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.14@northline-dispatch.test' });
const { page } = s;
const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const tall = async (h) => { await page.setViewportSize({ width: 1120, height: h }); await page.waitForTimeout(300); };

await tall(1700);
await s.go('/app/settings?tab=profile');
const cardOf = () => page.locator('section', { has: page.getByRole('heading', { name: 'Invoice branding' }) }).first();
await cardOf().waitFor();
await page.waitForTimeout(600);
// start from "no logo" so the first picture shows the empty card
if (await btn('Remove', cardOf()).count()) {
  await btn('Remove', cardOf()).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Remove', exact: true }).click();
  await btn('Upload logo', cardOf()).waitFor();
  await page.waitForTimeout(600);
  await s.calm();
}
const tabs = page.getByRole('tablist');
await s.snap('01-invoice-branding', { clip: cardOf(), marks: [
  [1, page.getByRole('button', { name: /Drop your logo here/ })],
  [2, btn('Upload logo', cardOf())],
  [3, cardOf().getByText(/^PNG or JPEG, up to 500 KB/)],
] });
void tabs;

await page.getByLabel('Choose a logo file').setInputFiles(LOGO);
await btn('Replace logo', cardOf()).waitFor();
await page.waitForTimeout(800);
await s.calm();
await s.snap('02-logo-uploaded', { clip: cardOf(), marks: [
  [1, cardOf().getByRole('img')],
  [2, cardOf().getByText('Company name', { exact: true }).locator('xpath=..')],
  [3, btn('Replace logo', cardOf())],
  [4, btn('Remove', cardOf())],
] });

// 03 A dispatch-fee invoice: the logo preview, Print and Download PDF
await tall(1300);
await s.go('/app/invoices?kind=dispatch_fee');
await page.locator('tbody tr').filter({ hasText: 'CEDAR FORK TRUCKING LLC' }).first().click();
const ed = page.getByRole('dialog', { name: /^Invoice #\d+ · dispatch fee$/ });
await ed.getByAltText('Your logo').waitFor();
await page.waitForTimeout(500);
const hb = await s.box(ed.locator('header').first()); const lb = await s.box(ed.locator('section').first());
await s.snap('03-fee-invoice-logo', { clip: { x: hb.x, y: hb.y, w: hb.w, h: lb.y + lb.h - hb.y }, marks: [
  [1, ed.getByAltText('Your logo').locator('xpath=..')],
] });
await s.snap('04-print-buttons', { clip: ed.locator('footer'), pad: 24, marks: [
  [1, btn('Print', ed)],
  [2, btn('Download PDF', ed)],
] });

// 05 The printable invoice page with the logo at the top (the page the Print button opens)
const id = new URL(page.url()).searchParams.get('open');
await tall(1000);
await page.goto(`/api/invoices/${id}/print`, { waitUntil: 'load' });
await page.waitForTimeout(600);
await s.snap('05-printed-invoice', { clip: { x: 0, y: 0, w: 1120, h: 620 }, pad: 0, dim: 0.15, marks: [
  [1, page.locator('.brand img')],
] });
await tall(860);
await s.close();
