// How to use Templates. Nothing is saved: the editor is filled and closed with Cancel, the delete question is cancelled.
import { start } from './_outreach-lib.mjs';
const s = await start();
const { page, content, fit, blur, tall, dialog } = s;
// belt and braces: no template is created, changed or deleted by this script
await page.route(/\/api\/(email\/templates|templates\/)/, (route) => (route.request().method() === 'GET' || /\/render|\/preview/.test(route.request().url()) ? route.fallback() : route.abort()));

await s.go('/app/templates');
const cards = page.locator('main ul > li');
await cards.first().waitFor();
await fit(1300);
const cb = await s.box(content);
const search = page.getByPlaceholder('Search name or wording');
const cat = page.getByRole('combobox', { name: 'Category' });
const sort = page.getByRole('combobox', { name: 'Sort' });
await s.snap('01-templates-page', { clip: { x: cb.x, y: cb.y, w: cb.w, h: 760 }, marks: [
  [1, [page.getByRole('tab', { name: /^Email/ }), page.getByRole('tab', { name: /^Text messages/ })]],
  [2, page.getByRole('button', { name: /starter/i }).first()],
  [3, page.getByRole('button', { name: 'New email template' })],
  [4, [search, cat, sort]],
  [5, cards.first()],
] });

// one card close up
const c0 = cards.first();
const b0 = await s.box(c0);
await s.snap('02-template-card', { clip: { x: b0.x - 30, y: b0.y - 30, w: b0.w * 2 + 60, h: b0.h + 60 }, marks: [
  [1, c0.locator('h3')],
  [2, c0.locator('span.rounded, span[class*="rounded"]').first()],
  [3, c0.locator('span.text-xs').first()],
  [4, c0.getByRole('button', { name: /^Edit / })],
  [5, c0.getByRole('button', { name: /^Duplicate / })],
  [6, c0.getByRole('button', { name: /^Delete / })],
] });

// filters
await search.fill('voicemail');
await s.pick(cat, 'Follow-up');
await s.pick(sort, 'Name');
await blur(); await page.waitForTimeout(500);
await fit(1300);
await s.snap('03-search-and-filters', { clip: content, marks: [[1, search], [2, cat], [3, sort]] });
await search.fill('');
await s.pick(cat, 'All categories');
await s.pick(sort, 'Most used');

// new template
await tall(1150, 1120);
await page.getByRole('button', { name: 'New email template' }).click();
const d = dialog();
await d.getByPlaceholder('Follow-up after voicemail').fill('Lane check for reefer carriers');
const subj = d.getByPlaceholder('Dispatch help for {{company}}');
await subj.fill('Reefer loads out of {{state}} for {{company}}');
const msg = d.locator('textarea');
await msg.fill('Hi {{first_name}},\n\nThis is {{my_name}} with {{my_company}}. We keep reefer trucks loaded out of {{city}}, {{state}} and handle the broker calls and paperwork.\n\nWhich lanes do you like to run? Call or text me at {{my_phone}}.');
await blur(); await page.waitForTimeout(400);
const chips = d.getByText('Insert a merge field', { exact: false }).locator('xpath=..');
await s.snap('04-new-email-template', { clip: d, pad: 14, marks: [
  [1, d.getByPlaceholder('Follow-up after voicemail')],
  [2, d.getByRole('combobox').first()],
  [3, subj],
  [4, msg],
  [5, chips],
  [6, d.getByRole('button', { name: 'Create template' })],
] });

await d.getByRole('tab', { name: 'Preview' }).click();
await d.getByText('Subject:').waitFor();
await page.waitForTimeout(500);
const seg = d.getByText('Sample data', { exact: true }).locator('xpath=ancestor::*[@role="radiogroup" or @role="group"][1]');
const pbox = d.getByText('Subject:').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
await s.snap('05-preview-sample-data', { clip: d, pad: 14, marks: [
  [1, d.getByRole('tab', { name: 'Preview' })],
  [2, d.getByText('Sample data', { exact: true })],
  [3, pbox],
] });

await d.getByText('A carrier', { exact: true }).click();
const cp = d.getByPlaceholder('Search carriers');
await cp.fill('HIGH PLAINS');
await d.getByRole('option').first().click();
await d.getByText('Subject:').waitFor();
await page.waitForTimeout(900); await blur();
await s.snap('06-preview-a-carrier', { clip: d, pad: 14, marks: [
  [1, d.getByText('A carrier', { exact: true })],
  [2, d.getByRole('button', { name: 'Change carrier' }).locator('xpath=..')],
  [3, d.getByText('Subject:').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')],
] });
await d.getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(400);

// delete question
await fit(1300);
await cards.first().getByRole('button', { name: /^Delete / }).click();
const q = dialog();
await q.waitFor(); await page.waitForTimeout(300);
await s.snap('07-delete-template', { clip: q, pad: 30, marks: [
  [1, q.locator('p').first()],
  [2, q.getByRole('button', { name: /Delete|Confirm/ }).last()],
] });
await q.getByRole('button', { name: 'Cancel' }).click();

// text messages
await page.getByRole('tab', { name: /^Text messages/ }).click();
await cards.first().waitFor(); await page.waitForTimeout(400);
await fit(1300);
const cb2 = await s.box(content);
await s.snap('08-text-messages', { clip: { x: cb2.x, y: cb2.y, w: cb2.w, h: 700 }, marks: [
  [1, page.getByRole('tab', { name: /^Text messages/ })],
  [2, page.getByText('DispatchDesk never sends texts.', { exact: false })],
  [3, page.getByRole('button', { name: 'New text template' })],
] });

await tall(1000, 1120);
await cards.first().locator('button').first().click();
const t = dialog();
await t.locator('textarea').waitFor(); await page.waitForTimeout(400); await blur();
await s.snap('09-edit-text-template', { clip: t, pad: 14, marks: [
  [1, t.locator('textarea')],
  [2, t.getByText(/characters/).first()],
  [3, t.getByText('Insert a merge field', { exact: false }).locator('xpath=..')],
  [4, t.getByRole('button', { name: 'Save template' })],
] });
await s.close();
