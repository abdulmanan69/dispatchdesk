// Help article "How to set up and manage a team": screenshots from the batch demo copy (fictional Northline Dispatch team).
//   node tools/help-shots/articles/how-to-use-teams.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab, showNav } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const OWNER = 'maya.17@northline-dispatch.test';
const INVITEE = 'dana.whitlock@northline-dispatch.test';

// 1. No team yet: the Create a team card (another fictional workspace that has no team; nothing is submitted).
{
  const s = await open({ port, out, email: 'maya.19@northline-dispatch.test' });
  const { page } = s;
  await s.go('/app/team');
  await page.getByPlaceholder('e.g. Fleet Co Dispatch').fill('Northline Dispatch');
  await page.locator('body').click({ position: { x: 600, y: 700 } });
  await showNav(page, 'Team'); await hideFab(page);
  await s.snap('01-create-team', { marks: [
    [1, page.getByRole('navigation').getByRole('link', { name: 'Team', exact: true })],
    [2, page.getByPlaceholder('e.g. Fleet Co Dispatch')],
    [3, page.getByRole('button', { name: 'Create team' })],
  ] });
  await s.close();
}

const s = await open({ port, out, email: OWNER, viewport: { width: 1280, height: 900 } });
const { page } = s;
// Production sends the invitation email; the local copy has no platform mail. Show the answer production gives.
await page.route(/\/api\/teams\/invitations$/, async (route) => {
  if (route.request().method() !== 'POST') return route.fallback();
  const resp = await route.fetch();
  const j = await resp.json();
  if (!resp.ok()) return route.fulfill({ response: resp });
  const token = (j.inviteLink || '').split('/invite/')[1];
  return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ...j, emailSent: true, emailError: undefined, inviteLink: `https://dispatchdeskcrm.com/invite/${token}` }) });
});
const card = (title) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first();
const tab = (name) => page.getByRole('tab', { name });
const row = (name) => card('Members').locator('tbody tr').filter({ hasText: name });

await s.go('/app/team');
if (!(await card('Pending invitations').getByText(INVITEE).count())) {
  await card('Invite someone').getByPlaceholder('name@example.com').fill(INVITEE);
  await s.pick(card('Invite someone').getByRole('combobox'), 'Dispatcher');
  await page.getByRole('button', { name: 'Send invite' }).click();
  await page.waitForTimeout(900);
  await s.go('/app/team');
}
await hideFab(page);
await s.snap('02-team-page', { marks: [
  [1, page.getByText(/members · .* you are the owner/)],
  [2, page.getByRole('button', { name: /waiting for a dispatcher/ })],
  [3, page.getByRole('tablist').first()],
  [4, card('Invite someone')],
] });
await page.setViewportSize({ width: 1400, height: 1500 });
await page.waitForTimeout(300);
await s.snap('03-members', { clip: card('Members'), marks: [
  [1, row('Marcus Hill').getByRole('combobox')],
  [2, row('Marcus Hill').getByRole('button', { name: 'Leads & sales' }).locator('..')],
  [3, row('Marcus Hill').getByRole('switch').nth(0)],
  [4, row('Marcus Hill').getByRole('switch').nth(1)],
  [5, row('Marcus Hill').getByRole('button', { name: 'Make owner' })],
  [6, row('Marcus Hill').getByRole('button', { name: 'Remove Marcus Hill' })],
] });
await s.snap('05-pending-invitations', { clip: card('Pending invitations'), marks: [
  [1, card('Pending invitations').locator('li').first().locator('div').first()],
  [2, card('Pending invitations').getByRole('button', { name: 'Revoke' }).first()],
] });
await page.setViewportSize({ width: 1280, height: 900 });
await row('Elena Cruz').getByRole('button', { name: 'Remove Elena Cruz' }).click();
await page.waitForTimeout(400);
const dlg = page.getByRole('dialog');
await s.snap('04-remove-member', { clip: dlg, pad: 40, marks: [
  [1, dlg.getByRole('combobox')],
  [2, dlg.getByRole('button', { name: 'Remove' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();

await page.setViewportSize({ width: 1280, height: 1300 });
const body = page.locator('main .space-y-5').first();
const top = async (loc, h) => { const b = await loc.boundingBox(); return { x: b.x, y: b.y, w: b.width, h: Math.min(h, b.height) }; };

await tab('To assign').click(); await page.waitForTimeout(900);
const wait = card('Waiting for a dispatcher');
await s.pick(wait.getByRole('combobox').first(), 'Jordan Reyes');
await s.snap('06-to-assign', { clip: body, marks: [
  [1, tab('To assign')],
  [2, wait.getByText('You pick a dispatcher for each one')],
  [3, wait.getByRole('combobox').first()],
  [4, wait.getByRole('button', { name: 'Assign' }).first()],
  [5, card('Handed over in the last 30 days')],
] });

await tab('Overview').click(); await page.waitForTimeout(900);
await s.snap('07-overview', { clip: body, marks: [
  [1, tab('Overview')],
  [2, page.getByRole('tablist').nth(1)],
  [3, page.locator('main .grid.grid-cols-2').first()],
  [4, card('By member')],
] });

await tab('Team board').click(); await page.waitForTimeout(900);
await s.snap('08-team-board', { clip: body, marks: [
  [1, tab('Team board')],
  [2, card('Last 7 days').locator('thead')],
  [3, card('Last 7 days').locator('tfoot')],
] });

await tab('Leaderboard').click(); await page.waitForTimeout(900);
const lb = card('Leaderboard');
await s.snap('09-leaderboard', { clip: body, marks: [
  [1, tab('Leaderboard')],
  [2, [lb.getByRole('tab', { name: 'Team' }), lb.getByRole('tab', { name: 'Just me' })]],
  [3, lb.getByRole('combobox')],
  [4, lb.locator('tbody tr').first()],
] });

await tab('Activity').click(); await page.waitForTimeout(900);
const b0 = await body.boundingBox(); const act = await card('Team activity').boundingBox();
await s.snap('10-activity', { clip: { x: b0.x, y: b0.y, w: b0.width, h: act.y - b0.y + 470 }, marks: [
  [1, tab('Activity')],
  [2, card('Team activity').locator('li').first()],
] });

await tab('Settings').click(); await page.waitForTimeout(900);
const set = card('Team settings');
await s.snap('11-settings', { clip: body, marks: [
  [1, set.getByRole('textbox').first()],
  [2, set.getByRole('combobox')],
  [3, [set.getByText('Everyone sees all team carriers'), set.getByText('Show team board and leaderboard to all members'), set.getByRole('switch').first()]],
  [4, [set.getByText('Work stays with the team when someone leaves'), set.getByRole('switch').nth(3)]],
  [5, set.getByRole('button', { name: 'Save settings' })],
  [6, page.getByRole('button', { name: 'Delete team' })],
] });
await page.getByRole('button', { name: 'Delete team' }).click(); await page.waitForTimeout(400);
const del = page.getByRole('dialog');
await s.snap('12-delete-team', { clip: del, pad: 40, marks: [
  [1, del.getByRole('textbox')],
  [2, del.getByRole('button', { name: 'Delete team' })],
] });
await del.getByRole('button', { name: 'Cancel' }).click();
await s.close();

// A member who is not the owner or a manager: fewer tabs, and Leave team in Settings.
{
  const m = await open({ port, out, email: 'jordan.reyes@northline-dispatch.test', viewport: { width: 1280, height: 900 } });
  await m.go('/app/team?tab=settings');
  await m.snap('13-member-view', { clip: m.page.locator('main .space-y-5').first(), marks: [
    [1, m.page.getByRole('tablist').first()],
    [2, m.page.getByRole('button', { name: 'Leave team' })],
  ] });
  await m.close();
}
