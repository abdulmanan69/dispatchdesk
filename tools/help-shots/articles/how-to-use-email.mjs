// How to use Email: every tab of /app/email in the fictional demo workspace. Nothing is sent: the script never
// clicks Send now, Schedule, Retry or Approve, and every POST to the email and AI routes is blocked.
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
await page.route(/\/api\/(email\/messages|email\/review|email\/accounts|ai\/)/, (route) => (route.request().method() === 'GET' ? route.fallback() : route.abort()));
const main = page.locator('main');
const tab = (name) => page.getByRole('tab', { name, exact: true });
const tabs = page.getByRole('tablist').first();
const statCard = (t) => page.getByText(t, { exact: true }).first().locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]');
const blur = () => page.evaluate(() => document.activeElement?.blur());
const tall = (h, w = 1120) => page.setViewportSize({ width: w, height: h });
// The page's own content box. fit() makes the window just taller than it, so the floating AI/Map dock sits below the crop.
const content = main.locator('> div').first();
async function fit(w = 1120) {
  await tall(700, w); await page.waitForTimeout(150);
  const h = await content.evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
  await tall(Math.ceil(h) + 130, w); await page.waitForTimeout(250);
}

// 01 the page
await s.go('/app/email');
await fit(1300);
await s.snap('01-email-page', { clip: content, marks: [
  [1, [statCard('Mailboxes connected'), statCard('Daily limit')]],
  [2, tabs],
  [3, page.getByRole('heading', { name: 'New email' }).locator('xpath=ancestor::section[1]')],
] });

// 02 compose
await fit();
const card = page.getByRole('heading', { name: 'New email' }).locator('xpath=ancestor::section[1]');
const to = card.getByPlaceholder('name@company.com');
const subject = card.getByPlaceholder(/^Subject\. Merge fields/);
const message = card.locator('textarea').first();
await to.fill('darnell@redfreight.test');
await subject.fill('Lanes for next week from {{my_company}}');
await message.fill('Hi Darnell,\n\nI am planning next week. Which days do you want to run, and where do you want to end up on Friday?\n\nReply here or call me at {{my_phone}}.\n\n{{my_first_name}}');
await blur(); await page.waitForTimeout(900);
await s.snap('02-compose', { clip: card, marks: [
  [1, card.getByRole('combobox').first()],
  [2, to],
  [3, card.getByRole('button', { name: 'Insert template' })],
  [4, subject],
  [5, message],
] });

// 03 template picker
await card.getByRole('button', { name: 'Insert template' }).click();
const pk = page.getByRole('dialog', { name: 'Choose an email template' });
await pk.getByRole('option').first().waitFor();
await page.waitForTimeout(300);
await s.snap('03-insert-template', { clip: card, marks: [
  [1, pk.locator('input')],
  [2, pk.getByRole('group', { name: 'Category' })],
  [3, pk.getByRole('option').first()],
  [4, pk.getByRole('link', { name: 'Manage' })],
] });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

// 04 preview
await card.getByRole('tab', { name: 'Preview' }).click();
await page.waitForTimeout(1200);
await s.snap('04-preview', { clip: card, marks: [
  [1, card.getByRole('tab', { name: 'Preview' })],
  [2, card.locator('[aria-live="polite"]')],
] });

// 05 merge field warnings
await card.getByRole('tab', { name: 'Write' }).click();
await message.fill('Hi {{first_name}},\n\nI am planning next week for {{compnay}}. Which days do you want to run?\n\n{{my_first_name}}');
await blur(); await page.waitForTimeout(1300); await fit();
await s.snap('05-merge-field-warnings', { clip: card, marks: [
  [1, message],
  [2, card.getByText(/^Not a merge field/).locator('xpath=..')],
] });

// 06 send, schedule, draft, AI draft
await message.fill('Hi Darnell,\n\nI am planning next week. Which days do you want to run, and where do you want to end up on Friday?\n\nReply here or call me at {{my_phone}}.\n\n{{my_first_name}}');
await blur(); await page.waitForTimeout(900);
await card.getByRole('button', { name: 'Schedule…' }).click();
const when = card.locator('input[type="datetime-local"]');
const d = new Date(Date.now() + 86400000); d.setHours(8, 30, 0, 0);
const p2 = (n) => String(n).padStart(2, '0');
await when.fill(`${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T08:30`);
await card.getByRole('button', { name: 'AI draft' }).click();
await card.getByLabel('Notes for the AI').fill('Reefer, runs Dallas to Atlanta. Ask which days he wants next week.');
await blur(); await page.waitForTimeout(400);
await fit(); await page.waitForTimeout(800);
const aiPanel = card.getByText('Notes for the AI').locator('xpath=ancestor::div[contains(@class,"rounded-md")][1]');
await s.snap('06-send-schedule-ai-draft', { clip: card, marks: [
  [1, card.getByRole('button', { name: 'Send now' })],
  [2, [card.getByText('Send at (your local time)'), card.getByRole('button', { name: 'Schedule', exact: true })]],
  [3, card.getByRole('button', { name: 'Save draft' })],
  [4, card.getByRole('button', { name: 'Preview' }).last()],
  [5, aiPanel],
] });

// 07 needs approval
await s.go('/app/email?tab=review');
await page.getByRole('button', { name: 'Review' }).first().waitFor();
await fit();
await s.snap('07-needs-approval', { clip: content, marks: [
  [1, tab(/^Needs approval/)],
  [2, page.locator('tbody tr').first().getByRole('button', { name: 'Review' })],
  [3, page.getByRole('button', { name: /^Approve selected/ })],
] });

// 08 sent
await s.go('/app/email?tab=sent');
await page.locator('tbody tr').first().waitFor();
const rowOf = (text) => page.locator('tbody tr').filter({ hasText: text }).first();
await fit();
await s.snap('08-sent', { clip: content, marks: [
  [1, page.getByPlaceholder('Search subject or recipient')],
  [2, rowOf('Your weekly statement').locator('td').nth(4)],
  [3, rowOf('dale@highfreight.test').locator('td').nth(4)],
  [4, rowOf('Reefer available in Macon').locator('td').nth(4)],
] });

// 09 one sent email
await rowOf('Rate confirmation for Dallas').click();
const view = page.getByRole('dialog');
await view.getByRole('button', { name: 'Mark replied' }).waitFor();
await page.waitForTimeout(300);
await s.snap('09-sent-email', { clip: view, marks: [
  [1, view.locator('dl')],
  [2, view.locator('pre')],
  [3, view.getByRole('button', { name: 'Mark replied' })],
] });
await page.keyboard.press('Escape');

// 10 replies
await s.go('/app/email?tab=replies');
await page.locator('tbody tr').first().waitFor();
await fit();
await s.snap('10-replies', { clip: content, marks: [
  [1, tab('Replies')],
  [2, page.locator('tbody tr').first()],
] });

// 11 scheduled
await s.go('/app/email?tab=scheduled');
await page.locator('tbody tr').first().waitFor();
await fit();
await s.snap('11-scheduled', { clip: content, marks: [
  [1, page.locator('thead th').nth(3)],
  [2, page.locator('tbody tr').first().getByRole('button', { name: 'Cancel' })],
] });

// 12 drafts
await s.go('/app/email?tab=drafts');
await page.locator('tbody tr').first().waitFor();
await fit();
await s.snap('12-drafts', { clip: content, marks: [
  [1, page.locator('tbody tr').first().getByRole('button', { name: 'Edit' })],
  [2, page.locator('tbody tr').first().getByRole('button', { name: 'Delete' })],
] });

// 13 failed
await s.go('/app/email?tab=failed');
await page.locator('tbody tr').first().waitFor();
await page.locator('tbody tr').first().click();
const fv = page.getByRole('dialog');
await fv.locator('pre').waitFor();
await page.waitForTimeout(300);
await s.snap('13-failed-reason', { clip: fv, marks: [
  [1, fv.locator('p.rounded-md').first()],
] });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await fit();
await s.snap('14-failed', { clip: content, marks: [
  [1, page.locator('tbody tr').first().getByRole('button', { name: 'Retry' })],
  [2, page.locator('tbody tr').first().getByRole('button', { name: 'Delete' })],
] });

// 15 templates tab
await s.go('/app/email?tab=templates');
await page.locator('tbody tr').first().waitFor();
await fit();
const cb = await s.box(content);
await s.snap('15-templates-tab', { clip: { ...cb, h: 800 }, marks: [
  [1, page.getByRole('button', { name: 'New template' })],
  [2, page.getByRole('link', { name: 'Template library' })],
  [3, page.locator('tbody tr').first()],
] });

// 16 mailboxes tab
await s.go('/app/email?tab=mailboxes');
await page.getByText('maya@northline-dispatch.test', { exact: true }).first().waitFor();
const box = (addr) => page.getByText(addr, { exact: true }).locator('xpath=ancestor::section[1]');
await fit();
await s.snap('16-mailboxes-tab', { clip: content, marks: [
  [1, page.getByRole('button', { name: 'Connect mailbox' })],
  [2, box('maya@northline-dispatch.test')],
] });

// 17 suppression tab
await s.go('/app/email?tab=suppression');
await page.locator('tbody tr').first().waitFor();
await fit();
await s.snap('17-suppression-tab', { clip: content, marks: [
  [1, [page.getByPlaceholder('email@company.com'), page.getByRole('button', { name: 'Add', exact: true })]],
  [2, page.locator('tbody')],
] });

// 18 signature tab
await s.go('/app/email?tab=signature');
const sigCard = page.getByRole('heading', { name: 'Email signature' }).locator('xpath=ancestor::section[1]');
await sigCard.waitFor();
await fit();
await s.snap('18-signature-tab', { clip: content, marks: [
  [1, page.getByLabel('Email signature')],
  [2, page.getByRole('textbox', { name: 'Mailing address' })],
  [3, page.getByRole('button', { name: 'Save signature' })],
] });
await s.close();
