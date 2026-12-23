// How to manage unsubscribes and your do-not-email list. Nothing is added or removed: the script only types.
// The public unsubscribe page needs a signed link from a real email, so its answer is a fixture in the shape of
// GET /api/public/unsubscribe (routes/public.js): { email, sender, unsubscribed }.
import { start } from './_outreach-lib.mjs';
const s = await start({ fixtures: { '/api/public/unsubscribe': () => ({ email: 'owner@flintridgehauling.test', sender: 'Maya Brooks', unsubscribed: false }) } });
const { page, content, fit, blur, tall } = s;

await s.go('/app/email?tab=suppression');
await page.locator('tbody tr').first().waitFor();
await fit(1300);
await s.snap('01-do-not-email-list', { clip: content, marks: [
  [1, s.tab('Suppression')],
  [2, page.locator('tbody')],
  [3, page.locator('thead th').nth(1), { pad: 6 }],
] });

await fit();
await page.getByPlaceholder('email@company.com').fill('dispatch@cypressbendtrucking.test');
await blur();
await s.snap('02-add-an-address', { clip: content, marks: [
  [1, page.getByPlaceholder('email@company.com')],
  [2, page.getByRole('button', { name: 'Add', exact: true })],
] });
await page.getByPlaceholder('email@company.com').fill('');

await page.getByPlaceholder('Search', { exact: true }).fill('flint');
await page.waitForTimeout(900);
await fit();
await s.snap('03-search-and-remove', { clip: content, marks: [
  [1, page.getByPlaceholder('Search', { exact: true })],
  [2, page.locator('tbody tr').first().getByRole('button', { name: 'Remove' })],
] });

// the carrier's own switch
await s.go('/app/carriers');
await page.getByText('HIGH PLAINS ROUTE CO').locator('visible=true').first().click();
await page.waitForURL(/\/app\/carriers\/.+/);
await page.waitForTimeout(900); await s.calm();
const sw = page.getByRole('switch', { name: 'Do not email' });
await fit();
await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('main')?.scrollTo?.(0, 0); });
await page.waitForTimeout(300);
const swb = await s.box(sw.locator('xpath=ancestor::section[1]'));
const cb = await s.box(content);
const top = (await s.box(page.getByRole('heading', { name: 'HIGH PLAINS ROUTE CO' }).first())).y - 30;
await s.snap('04-carrier-do-not-email', { clip: { x: cb.x, y: top, w: cb.w, h: Math.min(swb.y + swb.h - top + 10, 1300) }, marks: [
  [1, page.getByText('Do not email', { exact: true }).locator('visible=true').first()],
  [2, sw.locator('xpath=ancestor::label[1]')],
] });

// what the recipient sees
await tall(560);
await s.go('/unsubscribe?token=demo', { quiet: false });
const cardU = page.getByRole('heading', { name: 'Unsubscribe?' }).locator('xpath=..');
await cardU.waitFor();
await s.snap('05-unsubscribe-page', { clip: cardU, pad: 40, marks: [
  [1, cardU.getByRole('button', { name: 'Unsubscribe' })],
] });
await s.close();
