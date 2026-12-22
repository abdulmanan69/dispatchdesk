// Help article: How to export your carriers to CSV. Demo data: _leadsB-seed.mjs. The download itself is not started.
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
const main = page.locator('main');
const combo = (name) => page.getByRole('combobox', { name, exact: true });
await s.go('/app/carriers?stage=prospecting&sort=companyName&dir=asc');
await page.getByRole('button', { name: /^Filters/ }).click();
await page.waitForTimeout(400);
const field = (label) => page.getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await s.snap('01-filter-and-sort', { clip: main, marks: [
  [1, [combo('Stage'), field('Source')]],
  [2, page.locator('table thead').getByRole('button', { name: 'Carrier' })],
  [3, page.getByText(/^\d+ total/)],
] });
await page.getByRole('button', { name: /^Filters/ }).click();
await s.snap('02-export-button', { clip: { x: 282, y: 60, w: 838, h: 330 }, pad: 0, marks: [
  [1, main.getByRole('button', { name: 'Export CSV', exact: true })],
] });
await s.close();
