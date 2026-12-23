// Help article: How to email many carriers with a template. Demo data: _leadsB-seed.mjs.
// No email is sent or queued: only the preview request (dryRun) reaches the local server; any other bulk email request
// is refused here. The demo has no mailbox, so the preview answer gets a fictional SMTP mailbox and its capacity.
import { openB } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
let gmailOnly = false;
await ctx.route(/\/api\/carriers\/bulk\/email$/, async (route) => {
  const body = route.request().postDataJSON();
  if (!body?.dryRun) return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: { message: 'Sending is turned off for help screenshots' } }) });
  const j = await (await route.fetch()).json();
  if (gmailOnly) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...j, mailbox: null, capacity: null, mailboxNote: 'Gmail is for one-to-one email only' }) });
  const mailbox = { id: 'demo-mailbox', label: 'Northline Dispatch', fromEmail: 'maya@northline-dispatch.test' };
  const capacity = { mailbox: { ...mailbox, dailyLimit: 50, cooldownSeconds: 30 }, mailboxLeftToday: 50, planLeftToday: 300, sendableToday: 50, alreadyWaiting: 0 };
  return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...j, mailbox, capacity, mailboxNote: null }) });
});
const combo = (name) => page.getByRole('combobox', { name, exact: true });
const bulk = page.getByRole('region', { name: 'Bulk actions' });
const NAMES = ['BLUEBONNET FREIGHTWAYS', 'CANE RIVER FREIGHT LLC', 'COASTAL PLAIN FREIGHT LLC', 'CROSS TIMBERS CARRIERS', 'HIGH PLAINS ROUTE CO', 'HILL COUNTRY HAULERS'];

await s.go('/app/carriers?stage=lead&sort=companyName&dir=asc');
await page.setViewportSize({ width: 1120, height: 1300 });
for (const n of NAMES) await s.row(n).getByRole('checkbox').check();
await s.pick(combo('Bulk action'), 'Email with a template');
const card = await s.card(bulk).boundingBox(); const bb = await bulk.boundingBox();
await s.snap('01-choose-email', { clip: { x: card.x, y: bb.y - 8, w: card.width, h: 520 }, pad: 8, marks: [
  [1, s.row(NAMES[0]).getByRole('checkbox')],
  [2, combo('Bulk action')],
  [3, bulk.getByRole('button', { name: 'Write email' })],
] });
await page.setViewportSize({ width: 1120, height: 1000 });
await bulk.getByRole('button', { name: 'Write email' }).click();
const dlg = page.getByRole('dialog', { name: 'Email 6 carriers' });
await dlg.waitFor();

// 02 pick a template
await dlg.getByRole('button', { name: 'Use a template' }).click();
const picker = page.getByRole('dialog', { name: 'Choose an email template' });
await picker.waitFor(); await page.waitForTimeout(500);
await s.snap('02-pick-template', { clip: dlg, marks: [
  [1, dlg.getByRole('button', { name: 'Use a template' })],
  [2, picker.getByRole('option').first()],
  [3, picker.getByRole('link', { name: 'Manage' })],
] });
await picker.getByRole('option').first().click();
await page.waitForTimeout(900);

// 03 the message
const f = (label) => dlg.locator('label').filter({ hasText: new RegExp('^' + label + '( \\*)?$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await s.snap('03-write-message', { clip: dlg, marks: [
  [1, f('Subject')],
  [2, f('Message')],
  [3, dlg.getByText('Insert a field').locator('xpath=..')],
  [4, dlg.getByRole('button', { name: 'Preview' })],
] });

// 04 preview
await dlg.getByRole('button', { name: 'Preview' }).click();
await dlg.getByText('Will receive it').waitFor();
await dlg.getByText('Who is skipped and why').click();
await page.setViewportSize({ width: 1120, height: 1700 });
await page.waitForTimeout(500);
const tile = (t) => dlg.getByText(t, { exact: true }).locator('xpath=..');
await s.snap('04-preview', { clip: dlg, marks: [
  [1, [tile('Will receive it'), tile('From')]],
  [2, dlg.getByText(/can go out today/)],
  [3, dlg.locator('details')],
  [4, dlg.locator('article').first()],
  [5, dlg.getByRole('button', { name: /^Queue \d+ emails?$/ })],
  [6, dlg.getByRole('button', { name: 'Edit message' })],
] });

// 05 a Gmail one-click mailbox cannot send bulk email
gmailOnly = true;
await dlg.getByRole('button', { name: 'Edit message' }).click();
await dlg.getByRole('button', { name: 'Preview' }).click();
await dlg.getByText('Bulk email is not sent from Gmail', { exact: false }).waitFor();
await page.waitForTimeout(400);
const d = await dlg.boundingBox();
await s.snap('05-gmail-notice', { clip: { x: d.x, y: d.y, w: d.width, h: 330 }, marks: [
  [1, dlg.getByText('Bulk email is not sent from Gmail', { exact: false }).locator('xpath=ancestor::p[1]')],
  [2, tile('From')],
] });
await s.close();
