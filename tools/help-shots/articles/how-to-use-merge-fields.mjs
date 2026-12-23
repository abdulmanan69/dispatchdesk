// How to use merge fields. Nothing is saved or sent: editors are filled and closed with Cancel.
import { start } from './_outreach-lib.mjs';
const s = await start();
const { page, blur, tall, dialog } = s;
await page.route(/\/api\/(email\/templates|templates\/)/, (route) => (route.request().method() === 'GET' || /\/render|\/preview/.test(route.request().url()) ? route.fallback() : route.abort()));

// 1: the field buttons in the template editor
await tall(1150);
await s.go('/app/templates');
await page.getByRole('button', { name: 'New email template' }).click();
const d = dialog();
await d.getByPlaceholder('Follow-up after voicemail').fill('Intro for new carriers');
const subj = d.getByPlaceholder('Dispatch help for {{company}}');
const msg = d.locator('textarea');
await subj.fill('Dispatch help for ');
await subj.focus();
await d.getByRole('button', { name: '{{company}}', exact: true }).click();
await msg.fill('Hi {{first_name}},\n\nI saw that {{company}} runs {{equipment}} out of {{city}}, {{state}}. I am {{my_name}} with {{my_company}}.\n\nCan I call you this week? My number is ');
await msg.focus();
await d.getByRole('button', { name: '{{my_phone}}', exact: true }).click();
await blur(); await page.waitForTimeout(400);
const row = (label) => d.getByText(label, { exact: true }).locator('xpath=..');
await s.snap('01-insert-a-merge-field', { clip: d, pad: 14, marks: [
  [1, msg],
  [2, row('Carrier or broker')],
  [3, row('You')],
  [4, row('Load')],
  [5, row('Invoice')],
] });

// 2: the same text filled in for one carrier
await d.getByRole('tab', { name: 'Preview' }).click();
await d.getByRole('radio', { name: 'A carrier' }).click();
await d.getByPlaceholder('Search carriers').fill('RIVERBEND');
await d.getByRole('option').first().click();
await d.getByText('Subject:').waitFor();
await page.waitForTimeout(900); await blur();
const pbox = () => d.getByText('Subject:').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
await s.snap('02-filled-in-for-a-carrier', { clip: d, pad: 14, marks: [
  [1, d.getByRole('button', { name: 'Change carrier' }).locator('xpath=..')],
  [2, pbox()],
] });

// 3: a misspelled field and fields this carrier cannot fill
await d.getByRole('tab', { name: 'Edit' }).click();
await msg.fill('Hi {{frist_name}},\n\nLoad {{load_ref}} picks up in {{pickup_city}} on {{pickup_date}}. The rate is {{rate}}.\n\nReply to confirm.');
await d.getByRole('tab', { name: 'Preview' }).click();
await d.getByText(/Not a merge field/).waitFor();
await page.waitForTimeout(600); await blur();
await s.snap('03-warnings', { clip: d, pad: 14, marks: [
  [1, pbox()],
  [2, d.getByText(/Not a merge field/)],
  [3, d.getByText(/This carrier has no value for/)],
] });
await d.getByRole('button', { name: 'Cancel' }).click();
await s.close();
