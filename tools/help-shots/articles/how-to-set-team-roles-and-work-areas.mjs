// Help article "How to set roles and work areas for team members": screenshots from the batch demo copy.
// Nothing is changed: the role list is opened and closed, and the menus of a sales member and a dispatcher are shown.
//   node tools/help-shots/articles/how-to-set-team-roles-and-work-areas.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab, cardOf } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
// The pictures are all in the light theme, whatever theme the fictional member saved.
const fixtures = { '/api/auth/me': (j) => { if (j?.user) j.user.theme = 'light'; return j; } };

{
  const s = await open({ port, out, email: 'maya.17@northline-dispatch.test', viewport: { width: 1400, height: 1500 }, fixtures });
  const { page } = s; const card = cardOf(page);
  await s.go('/app/team'); await hideFab(page);
  const members = card('Members');
  const row = (name) => members.locator('tbody tr').filter({ hasText: name });
  // A row near the top, so the open list stays inside the card.
  await row('Jordan Reyes').getByRole('combobox').click(); await page.waitForTimeout(300);
  await s.snap('01-role', { clip: members, marks: [
    [1, row('Jordan Reyes').getByRole('combobox')],
    [2, page.getByRole('listbox')],
    [3, row('Maya Brooks').getByText('Owner')],
  ] });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await s.snap('02-tools', { clip: members, marks: [
    [1, row('Priya Shah').getByText('All tools')],
    [2, row('Jordan Reyes').getByRole('button', { name: 'Dispatch' }).locator('..')],
    [3, row('Marcus Hill').getByRole('button', { name: 'Leads & sales' }).locator('..')],
    [4, members.getByText(/^Tools:/).locator('..')],
  ] });
  await s.snap('03-switches', { clip: members, marks: [
    [1, [members.getByRole('columnheader', { name: 'Sees team data' }), row('Sam Ortiz').getByRole('switch').nth(0)]],
    [2, [members.getByRole('columnheader', { name: 'Manages members' }), row('Sam Ortiz').getByRole('switch').nth(1)]],
  ] });
  await s.close();
}

// What each member's menu looks like. The menu keeps its groups closed, so every group is opened for the picture
// (the app opens them all on the dd:tour event; the tour popover that comes with it is closed again).
for (const [email, file, groups] of [
  ['marcus.hill@northline-dispatch.test', '04-sales-menu', ['leads', 'sales']],
  ['jordan.reyes@northline-dispatch.test', '05-dispatcher-menu', ['leads', 'dispatch']],
]) {
  const H = 1320;
  const s = await open({ port, out, email, viewport: { width: 1280, height: H }, fixtures });
  const { page } = s;
  await s.go('/app/team');
  await page.evaluate(() => window.dispatchEvent(new Event('dd:tour')));
  await page.waitForTimeout(1500);
  await s.calm(); await page.waitForTimeout(400);
  if (!page.url().includes('/app/team')) { await page.goBack().catch(() => {}); await page.waitForTimeout(800); await s.calm(); }
  await hideFab(page);
  const nav = page.locator('nav[aria-label="App"]');
  const group = (g) => page.locator(`[data-tour="nav-group-${g}"]`).locator('..');
  console.log(file, (await nav.innerText()).replace(/\n+/g, ' | '));
  await s.snap(file, { clip: { x: 0, y: 0, w: 520, h: H }, pad: 0, maxw: 900, marks: [[1, nav.locator('> div').first()], ...groups.map((g, i) => [i + 2, group(g)])] });
  if (file === '04-sales-menu') {
    await s.go('/app/loads'); await hideFab(page);
    await s.snap('06-not-turned-on', { clip: { x: 240, y: 0, w: 1040, h: 360 }, pad: 0, marks: [
      [1, page.getByText('Dispatch is not turned on for you').locator('..')],
    ] });
  }
  await s.close();
}
