// Help article "How to set roles and work areas for team members": screenshots from the batch demo copy.
// Nothing is changed: the role list is opened and closed, and the menus of a sales member and a dispatcher are shown.
//   node tools/help-shots/articles/how-to-set-team-roles-and-work-areas.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab, cardOf } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];

{
  const s = await open({ port, out, email: 'maya.17@northline-dispatch.test', viewport: { width: 1280, height: 1500 } });
  const { page } = s; const card = cardOf(page);
  await s.go('/app/team'); await hideFab(page);
  const members = card('Members');
  const row = (name) => members.locator('tbody tr').filter({ hasText: name });
  await row('Sam Ortiz').getByRole('combobox').click(); await page.waitForTimeout(300);
  await s.snap('01-role', { clip: members, marks: [
    [1, members.getByRole('columnheader', { name: 'Role' })],
    [2, row('Sam Ortiz').getByRole('combobox')],
    [3, page.getByRole('listbox')],
    [4, row('Maya Brooks').getByText('Owner')],
  ] });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await s.snap('02-tools', { clip: members, marks: [
    [1, row('Marcus Hill').getByRole('button', { name: 'Leads & sales' }).locator('..')],
    [2, row('Jordan Reyes').getByRole('button', { name: 'Dispatch' }).locator('..')],
    [3, row('Priya Shah').getByText('All tools')],
    [4, members.getByText(/^Tools:/).locator('..')],
  ] });
  await s.snap('03-switches', { clip: members, marks: [
    [1, [members.getByRole('columnheader', { name: 'Sees team data' }), row('Sam Ortiz').getByRole('switch').nth(0)]],
    [2, [members.getByRole('columnheader', { name: 'Manages members' }), row('Sam Ortiz').getByRole('switch').nth(1)]],
  ] });
  await s.close();
}

// What each member's menu looks like.
for (const [email, file, groups] of [
  ['marcus.hill@northline-dispatch.test', '04-sales-menu', ['leads', 'sales']],
  ['jordan.reyes@northline-dispatch.test', '05-dispatcher-menu', ['leads', 'sales', 'dispatch']],
]) {
  const s = await open({ port, out, email, viewport: { width: 1280, height: 1180 } });
  const { page } = s;
  await s.go('/app/team'); await hideFab(page);
  const group = (g) => page.locator(`[data-tour="nav-group-${g}"]`).locator('..');
  await s.snap(file, { clip: { x: 0, y: 0, w: 720, h: 1180 }, pad: 0, marks: groups.map((g, i) => [i + 1, group(g)]) });
  if (file === '04-sales-menu') {
    await s.go('/app/loads'); await hideFab(page);
    await s.snap('06-not-turned-on', { clip: { x: 240, y: 0, w: 1040, h: 360 }, pad: 0, marks: [
      [1, page.getByText('Dispatch is not turned on for you').locator('..')],
    ] });
  }
  await s.close();
}
