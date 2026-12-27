// Help article "How to invite your team": screenshots from the batch demo copy (fictional Northline Dispatch team).
// Run grow-demo-reset.mjs on the copy first: this script really creates an invitation (no email leaves the machine:
// the copy has no platform mail) and really accepts it as the fictional invited user.
//   node tools/help-shots/articles/how-to-invite-your-team.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const OWNER = 'maya.17@northline-dispatch.test';
const LEO = 'leo.barnes@northline-dispatch.test';
let token = null;

const s = await open({ port, out, email: OWNER, viewport: { width: 1280, height: 900 } });
const { page } = s;
// Production sends the invitation email and builds the link on its own address. The copy has no platform mail and
// links to localhost, so the answer is shown as production gives it. The token is kept to open the invitation locally.
await page.route(/\/api\/teams\/invitations$/, async (route) => {
  if (route.request().method() !== 'POST') return route.fallback();
  const resp = await route.fetch();
  const j = await resp.json();
  if (!resp.ok()) return route.fulfill({ response: resp });
  token = (j.inviteLink || '').split('/invite/')[1];
  return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ...j, emailSent: true, emailError: undefined, devToken: undefined, inviteLink: `https://dispatchdeskcrm.com/invite/${token}` }) });
});
const card = (title) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first();
await s.go('/app/team'); await hideFab(page);
const inv = card('Invite someone');
await inv.getByPlaceholder('name@example.com').fill(LEO);
await inv.getByRole('combobox').click(); await page.waitForTimeout(300);
const lbx = await s.box(page.getByRole('listbox'));
await s.snap('01-invite-form', { clip: { x: 240, y: 0, w: 1040, h: Math.max(580, Math.round(lbx.y + lbx.h + 24)) }, pad: 0, marks: [
  [1, page.getByRole('tab', { name: 'Members' })],
  [2, inv.getByPlaceholder('name@example.com')],
  [3, page.getByRole('listbox')],
] });
await page.getByRole('option', { name: 'Sales', exact: true }).click(); await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Send invite' }).click();
await page.getByLabel('Invitation link').waitFor();
await page.waitForTimeout(600);
await s.calm();
await page.setViewportSize({ width: 1280, height: 1500 }); await page.waitForTimeout(300);
await s.snap('02-invite-sent', { clip: inv, marks: [
  [1, inv.getByText(/^Email sent to/)],
  [2, page.getByLabel('Invitation link')],
  [3, inv.getByRole('button', { name: 'Copy' })],
] });
const pend = card('Pending invitations');
await s.snap('03-pending-invitations', { clip: pend, marks: [
  [1, pend.locator('li').filter({ hasText: LEO }).locator('div').first()],
  [2, pend.locator('li').filter({ hasText: LEO }).getByRole('button', { name: 'Revoke' })],
] });
await s.close();
if (!token) throw new Error('no invitation token');

// The invited person opens the link while signed out.
{
  const g = await open({ port, out, login: false, viewport: { width: 1120, height: 620 } });
  await g.go(`/invite/${token}`);
  const box = g.page.locator('div.rounded-xl').filter({ has: g.page.getByRole('heading', { name: /^Join / }) }).first();
  await g.snap('04-invitation-signed-out', { clip: box, pad: 60, marks: [
    [1, box.getByRole('link', { name: 'Create account' })],
    [2, box.getByRole('link', { name: 'Log in' })],
  ] });
  await g.close();
}
// Signed in with the invited email: the Team page lists the invitation, and the link shows Accept invitation.
{
  const m = await open({ port, out, email: LEO, viewport: { width: 1120, height: 620 } });
  const p = m.page;
  await m.go('/app/team');
  const mine = p.locator('section').filter({ has: p.getByRole('heading', { name: 'Invitations for you', exact: true }) }).first();
  await m.snap('06-invitations-for-you', { clip: { x: 0, y: 0, w: 1120, h: 330 }, pad: 0, marks: [
    [1, mine.locator('li').first().locator('div').first()],
    [2, mine.getByRole('button', { name: 'Accept' })],
  ] });
  await m.go(`/invite/${token}`);
  const box = p.locator('div.rounded-xl').filter({ has: p.getByRole('heading', { name: /^Join / }) }).first();
  await m.snap('05-accept-invitation', { clip: box, pad: 60, marks: [
    [1, p.getByText(/invited .* to join as/)],
    [2, p.getByRole('button', { name: 'Accept invitation' })],
    [3, p.getByText(/^Expires/)],
  ] });
  await p.getByRole('button', { name: 'Accept invitation' }).click();
  await p.waitForURL(/\/app\/team/); await p.waitForTimeout(1200);
  await p.setViewportSize({ width: 1280, height: 900 }); await p.waitForTimeout(5000); await hideFab(p); // the "You joined" toast is gone by now
  await m.snap('07-joined', { marks: [
    [1, p.getByText(/members · .* you are a salesperson/)],
    [2, p.locator('tbody tr').filter({ hasText: 'Leo Barnes' })],
  ] });
  await m.close();
}
