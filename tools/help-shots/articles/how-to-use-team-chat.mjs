// Help article "How to use team chat": screenshots from the batch demo copy (fictional Northline Dispatch team).
//   node tools/help-shots/articles/how-to-use-team-chat.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const OWNER = 'maya.17@northline-dispatch.test';
const MEMBER = 'jordan.reyes@northline-dispatch.test';
// This workspace is saved with the dark theme; the help pictures are all light.
const fixtures = { '/api/auth/me': (j) => { if (j?.user) j.user.theme = 'light'; return j; } };
const say = async (page, text) => { await page.getByLabel(/^Message /).fill(text); await page.keyboard.press('Enter'); await page.waitForTimeout(700); };

// The conversation is written through the chat page itself, by the two fictional members, only when it is empty.
{
  const s = await open({ port, out, email: OWNER, viewport: { width: 1280, height: 800 }, fixtures });
  await s.go('/app/chat', { quiet: false });
  await s.page.waitForTimeout(800);
  // Earlier trial messages of this copy are removed so the conversation reads as one exchange.
  for (const old of ['Reefer lanes out of Georgia look strong today.', 'Morning. Two new signed carriers are in To assign.']) {
    const li = s.page.locator('ol > li').filter({ hasText: old }).last();
    if (await li.count()) { await li.hover(); await li.getByRole('button', { name: 'Delete this message' }).click(); await s.page.getByRole('button', { name: 'Delete for everyone' }).click(); await s.page.waitForTimeout(600); }
  }
  const done = await s.page.getByText('Thanks. Assigning them to you now.').first().isVisible().catch(() => false);
  const jordan = await s.page.getByText('I can take both.').first().isVisible().catch(() => false);
  if (!jordan && await s.page.getByText('Thanks. Assigning them to you now.').first().isVisible().catch(() => false)) {
    const li = s.page.locator('ol > li').filter({ hasText: 'Thanks. Assigning them to you now.' }).last();
    await li.hover(); await li.getByRole('button', { name: 'Delete this message' }).click(); await s.page.getByRole('button', { name: 'Delete for everyone' }).click(); await s.page.waitForTimeout(600);
  }
  if (!jordan && await s.page.getByText('No messages yet').isVisible().catch(() => false)) await say(s.page, 'Morning. Two signed carriers are waiting in To assign.');
  await s.close();
  if (!jordan) {
    const m = await open({ port, out, email: MEMBER, viewport: { width: 1280, height: 800 }, fixtures });
    await m.go('/app/chat', { quiet: false });
    await say(m.page, 'I can take both. My reefer truck is empty in Atlanta after 2 PM.');
    await m.page.getByRole('button', { name: /Maya Brooks/ }).click(); await m.page.waitForTimeout(500);
    await say(m.page, 'Can you call me about the Riverbend rate before noon?');
    await m.close();
    const o = await open({ port, out, email: OWNER, viewport: { width: 1280, height: 800 }, fixtures });
    await o.go('/app/chat', { quiet: false });
    await say(o.page, 'Thanks. Assigning them to you now.');
    await o.close();
  }
}

// The teammate opens the team channel, so the owner's messages show as read and the teammate as seen.
{
  const m = await open({ port, out, email: MEMBER, viewport: { width: 1280, height: 800 }, fixtures });
  await m.go('/app/chat', { quiet: false });
  await m.page.waitForTimeout(1500);
  await m.close();
}

const s = await open({ port, out, email: OWNER, viewport: { width: 1280, height: 800 }, fixtures });
const { page } = s;
// The capture browser has no notification permission; show the page as a person sees it before they choose.
await page.addInitScript(() => { try { Object.defineProperty(Notification, 'permission', { get: () => 'default' }); } catch { /* keep */ } });
const nav = page.getByRole('navigation').getByRole('link', { name: /^Team chat/ });
const side = page.getByRole('complementary', { name: 'Conversations' });
const rows = side.locator('button.w-full');

await s.go('/app/chat', { quiet: false });
await hideFab(page);
await s.snap('01-open-team-chat', { marks: [
  [1, nav],
  [2, rows.nth(0)],
  [3, [rows.nth(1), rows.nth(2)]],
  [4, side.getByRole('button', { name: /Jordan Reyes/ })],
  [5, page.getByRole('button', { name: 'Turn on notifications' })],
] });

await page.getByLabel(/^Message /).fill('Loads for Monday are posted.');
await s.snap('02-send-a-message', { marks: [
  [1, rows.nth(0)],
  [2, page.getByLabel(/^Message /)],
  [3, page.getByRole('button', { name: 'Send' })],
] });
await page.getByLabel(/^Message /).fill('');

await side.getByRole('button', { name: /Jordan Reyes/ }).click(); await page.waitForTimeout(600);
await hideFab(page);
await s.snap('03-private-message', { marks: [
  [1, side.getByRole('button', { name: /Jordan Reyes/ })],
  [2, page.getByText(/private, only the two of you/)],
  [3, page.getByLabel(/^Message /)],
] });

await rows.nth(0).click(); await page.waitForTimeout(600);
const mine = page.locator('ol > li').filter({ hasText: 'Thanks. Assigning them to you now.' }).last();
await mine.hover(); await page.waitForTimeout(200);
await mine.getByRole('button', { name: 'Delete this message' }).click(); await page.waitForTimeout(300);
await hideFab(page);
await s.snap('04-delete-a-message', { marks: [
  [1, page.getByRole('button', { name: 'Delete for me' })],
  [2, page.getByRole('button', { name: 'Delete for everyone' })],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);

// Emoji list.
await page.mouse.move(640, 300);
const box = page.getByLabel(/^Message /);
await box.fill('Nice work on the Riverbend load ');
await page.getByRole('button', { name: 'Emoji' }).click(); await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Add 🎉' }).click(); await page.waitForTimeout(200);
await hideFab(page);
await s.snap('05-emoji', { marks: [
  [1, page.getByRole('button', { name: 'Emoji' })],
  [2, page.getByRole('dialog', { name: 'Emoji' })],
] });
await page.keyboard.press('Escape');

// Shortcuts list.
await box.fill('/'); await page.waitForTimeout(300);
await page.keyboard.press('ArrowDown');
await hideFab(page);
await s.snap('06-shortcuts', { marks: [
  [1, box],
  [2, page.getByRole('listbox', { name: 'Shortcuts' })],
  [3, page.getByRole('option').nth(1)],
] });
await box.fill('');

// Team numbers, as the owner sees them.
await page.getByRole('button', { name: 'Leaderboard', exact: true }).click(); await page.waitForTimeout(300);
await box.fill('/transfers'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
await hideFab(page);
await s.snap('07-team-numbers', { marks: [
  [1, page.getByText('transfers to dispatch').locator('xpath=..').locator('xpath=..')],
  [2, page.getByText('Received from sales').locator('xpath=..').locator('xpath=..')],
  [3, box],
] });
await box.fill('');
// Reply to a teammate's message. The reply is typed, not sent, so a rerun starts from the same conversation.
const theirs = page.locator('ol > li').filter({ hasText: 'I can take both.' }).last();
await theirs.hover(); await theirs.getByRole('button', { name: 'Reply' }).click(); await page.waitForTimeout(300);
await box.fill('Good. I will send you both rate confirmations.');
await page.mouse.move(640, 300);
await hideFab(page);
await s.snap('11-reply', { marks: [
  [1, page.getByText(/^Replying to /).locator('xpath=../..')],
  [2, box],
] });
await box.fill(''); await page.getByRole('button', { name: 'Cancel reply' }).click();

// Ticks and message info.
await page.getByRole('button', { name: 'Hide leaderboard' }).click().catch(() => {});
const sentRow = page.locator('ol > li').filter({ hasText: 'Thanks. Assigning them to you now.' }).last();
await sentRow.getByRole('button', { name: /Message info/ }).click(); await page.waitForTimeout(400);
const infoDlg = page.getByRole('dialog', { name: 'Message info' });
await hideFab(page);
await s.snap('08-message-info', { marks: [
  [1, infoDlg.locator('div.rounded-xl').first()],
  [2, infoDlg.locator('ul')],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);

// Groups. A group left by an earlier run is deleted first.
const oldGroup = side.getByRole('button', { name: /Georgia reefers/ });
if (await oldGroup.count()) {
  await oldGroup.first().click(); await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Group info' }).click();
  await page.getByRole('button', { name: 'Delete group' }).click();
  await page.getByRole('button', { name: 'Delete for everyone' }).click(); await page.waitForTimeout(900);
}
await page.getByRole('button', { name: 'New group' }).click(); await page.waitForTimeout(300);
const groupDlg = page.getByRole('dialog', { name: 'New group' });
await groupDlg.getByRole('textbox').fill('Georgia reefers');
await groupDlg.getByLabel('Jordan Reyes').check();
await hideFab(page);
await s.snap('09-new-group', { marks: [
  [1, groupDlg.getByRole('textbox')],
  [2, groupDlg.locator('ul')],
  [3, groupDlg.getByRole('button', { name: 'Create group' })],
] });
await groupDlg.getByRole('button', { name: 'Create group' }).click(); await page.waitForTimeout(1200);
await say(page, 'Two reefers are free in Atlanta on Monday.');
await page.waitForTimeout(6000); // the "Group created" note goes away
await hideFab(page);
await s.snap('10-group', { marks: [
  [1, side.getByRole('button', { name: /Georgia reefers/ })],
  [2, page.getByRole('button', { name: 'Group info' })],
] });
await s.close();
