// Help article "How to set roles and work areas for team members": screenshots from the batch demo copy.
// Nothing is changed: the role list and the permissions dialog are opened and closed, and the menus of a sales member and a dispatcher are shown.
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
  // One member's permissions: the dialog is opened and closed, nothing is switched.
  await s.snap('03-permissions-button', { clip: members, marks: [
    [1, [members.getByRole('columnheader', { name: 'Permissions' }), row('Sam Ortiz').getByRole('button', { name: /Permissions for/ })]],
    [2, row('Priya Shah').getByText('Everything')],
  ] });
  await row('Sam Ortiz').getByRole('button', { name: /Permissions for/ }).click(); await page.waitForTimeout(500);
  const dialog = page.getByRole('dialog');
  await s.snap('07-member-permissions', { clip: dialog, marks: [
    [1, dialog.getByRole('region', { name: 'Tools' })],
    [2, dialog.getByRole('region', { name: 'Carriers and data' })],
    [3, dialog.getByRole('region', { name: 'Team', exact: true })],
    [4, dialog.getByRole('button', { name: 'Done' })],
  ] });
  await dialog.getByRole('button', { name: 'Done' }).click(); await page.waitForTimeout(300);
  // What each role may do.
  await s.go('/app/team?tab=roles'); await hideFab(page);
  const matrix = card('What each role may do');
  await s.snap('08-roles', { clip: page.locator('main'), marks: [
    [1, page.getByRole('tab', { name: 'Roles & permissions' })],
    [2, matrix.getByRole('columnheader', { name: 'Owner' }).locator('..')],
    [3, matrix.getByRole('checkbox', { name: 'Export to CSV for Sales' }).locator('..')],
    [4, matrix.getByText(/To change one person/).locator('..')],
  ] });
  await s.close();
}

// The team's own roles. The copy has none, so the answer of the team request gets two fictional ones for the picture
// (nothing is written): Closer, held by Elena Cruz, and Night dispatcher.
{
  const base = { leads: true, sequences: true, invoices: true, reports: true, viewAll: false, editAll: false, deleteCarriers: true, export: true, manageMembers: false, assign: false, overview: false };
  const own = [
    { id: 'cr_closer', name: 'Closer', base: 'sales', areas: ['sales'], perms: { ...base, deleteCarriers: false, export: false }, members: 1 },
    { id: 'cr_night', name: 'Night dispatcher', base: 'dispatcher', areas: ['dispatch'], perms: { ...base, invoices: false, reports: false }, members: 0 },
  ];
  const withRoles = { ...fixtures, '/api/teams/mine': (j) => {
    if (!j?.team) return j;
    j.team.customRoles = own; j.team.maxCustomRoles = 20;
    for (const m of j.members) if (m.name === 'Elena Cruz') Object.assign(m, { customRole: 'cr_closer', roleName: 'Closer', perms: own[0].perms });
    return j;
  } };
  const s = await open({ port, out, email: 'maya.17@northline-dispatch.test', viewport: { width: 1400, height: 1700 }, fixtures: withRoles });
  const { page } = s; const card = cardOf(page);
  await s.go('/app/team?tab=roles'); await hideFab(page);
  const mine = card('Your roles'); const table = card('What each role may do');
  await s.snap('09-your-roles', { clip: mine, marks: [
    [1, mine.getByRole('button', { name: 'New role' })],
    [2, mine.locator('li').first().locator('div').first()],
    [3, mine.locator('li').first().getByRole('button', { name: 'Rename Closer' }).locator('..')],
  ] });
  await s.snap('11-role-columns', { clip: table, marks: [
    [1, [table.getByRole('columnheader', { name: 'Closer' }), table.getByRole('columnheader', { name: 'Night dispatcher' })]],
    [2, table.getByRole('checkbox', { name: 'Export to CSV for Closer' }).locator('..')],
  ] });
  await mine.getByRole('button', { name: 'New role' }).click(); await page.waitForTimeout(400);
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(/Role name/).fill('Weekend dispatcher');
  await dialog.getByLabel(/Works like/).click(); await page.getByRole('option', { name: 'Dispatcher', exact: true }).click(); await page.waitForTimeout(300);
  await s.snap('10-new-role', { clip: dialog, marks: [
    [1, dialog.getByLabel(/Role name/)],
    [2, dialog.getByLabel(/Works like/)],
    [3, dialog.getByRole('button', { name: 'Dispatch', exact: true }).locator('..')],
    [4, dialog.getByRole('button', { name: 'Create role' })],
  ] });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await s.go('/app/team'); await hideFab(page);
  const members = card('Members');
  const row = (name) => members.locator('tbody tr').filter({ hasText: name });
  await row('Elena Cruz').getByRole('combobox').click(); await page.waitForTimeout(300);
  await s.snap('12-give-role', { clip: members, marks: [
    [1, row('Elena Cruz').getByRole('combobox')],
    [2, page.getByRole('listbox')],
  ] });
  await page.keyboard.press('Escape');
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
