import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const auth = vi.hoisted(() => ({ user: { id: 'u-owner', name: 'Owner Olivia', team: { role: 'owner', areas: ['sales', 'dispatch'] } } }));
vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: () => ({ ...auth, refresh: vi.fn(), can: () => true }) }));
const calls = vi.hoisted(() => ({ patch: [], post: [] }));
const team = vi.hoisted(() => ({
  team: { id: 't1', name: 'Fleet Co', ownerId: 'u-owner', leaderboardEnabled: true, managersSeeAll: true, membersSeeAll: false, handoffMode: 'manager', keepWorkOnLeave: true },
  me: { role: 'owner', canManage: true, isLead: true, canAssign: true, leadArea: null, areas: ['sales', 'dispatch'], toAssign: 1 },
  seats: null, invitations: [],
  members: [
    { id: 'm1', userId: 'u-owner', role: 'owner', name: 'Owner Olivia', email: 'o@example.test', areas: ['sales', 'dispatch'], canViewTeamData: true, canManageMembers: true },
    { id: 'm2', userId: 'u-sales', role: 'sales', name: 'Sales Sam', email: 's@example.test', areas: ['sales'], canViewTeamData: false, canManageMembers: false },
    { id: 'm3', userId: 'u-disp', role: 'dispatcher', name: 'Dispatcher Dee', email: 'd@example.test', areas: ['dispatch'], canViewTeamData: false, canManageMembers: false },
  ],
}));
vi.mock('../../lib/api.js', () => ({
  api: {
    get: vi.fn(async (url) => {
      if (url === '/api/teams/mine') return team;
      if (url === '/api/teams/handoffs') {
        return {
          handoffMode: 'manager',
          pending: [{ id: 'c1', companyName: 'Signed Freight LLC', dotNumber: '1234567', city: 'Dallas', state: 'TX', soldBy: { id: 'u-sales', name: 'Sales Sam' }, signedAt: new Date().toISOString(), dispatchFeePercent: 8 }],
          assigned: [],
          dispatchers: [{ userId: 'u-disp', name: 'Dispatcher Dee', role: 'dispatcher' }],
        };
      }
      return { items: [], rows: [], totals: {} };
    }),
    patch: vi.fn(async (url, body) => { calls.patch.push([url, body]); return { member: {} }; }),
    post: vi.fn(async (url, body) => { calls.post.push([url, body]); return { carrier: { id: 'c1' }, invitation: { email: body?.email }, emailSent: true, inviteLink: 'https://example.test/invite/x' }; }),
    del: vi.fn(),
  },
}));
vi.mock('../../components/Toast.jsx', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }));

const { default: Team } = await import('./Team.jsx');
const { api } = await import('../../lib/api.js');

const renderAt = (url = '/app/team') => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[url]}><Team /></MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => { calls.patch.length = 0; calls.post.length = 0; });

describe('Team page', () => {
  it('shows roles and the tools each member uses, and lets the manager switch tools on', async () => {
    renderAt();
    const row = (await screen.findByText('Sales Sam')).closest('tr');
    const sales = within(row).getByRole('button', { name: 'Leads & sales' });
    const dispatch = within(row).getByRole('button', { name: 'Dispatch' });
    expect(sales).toHaveAttribute('aria-pressed', 'true');
    expect(dispatch).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(dispatch);
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/members/u-sales', { areas: ['sales', 'dispatch'] }]));
    // Owners always have every tool.
    expect(within(screen.getByText('Owner Olivia', { selector: 'p' }).closest('tr')).getByText('All tools')).toBeInTheDocument();
    // A banner points to carriers waiting for a dispatcher.
    expect(screen.getByText(/1 signed carrier/)).toBeInTheDocument();
  });

  it('lists signed carriers waiting for a dispatcher and assigns one', async () => {
    renderAt('/app/team?tab=assign');
    expect(await screen.findByText('Signed Freight LLC')).toBeInTheDocument();
    expect(screen.getByText(/Signed by Sales Sam/)).toHaveTextContent('8% fee');
    fireEvent.click(screen.getByRole('button', { name: 'Assign' }));
    await vi.waitFor(() => expect(calls.post).toContainEqual(['/api/teams/handoffs/c1/assign', { userId: 'u-disp' }]));
  });

  it('has one Leaderboard tab and no Team board tab, and an old Team board link opens the Leaderboard', async () => {
    renderAt('/app/team?tab=board');
    expect(await screen.findByRole('tab', { name: /Leaderboard/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tab', { name: /Team board/ })).toBeNull();
  });

  it('keeps the Leaderboard tab for a member when the team does not show the leaderboard to everyone', async () => {
    const before = { team: team.team, me: team.me };
    team.team = { ...team.team, leaderboardEnabled: false };
    team.me = { role: 'dispatcher', canManage: false, isLead: false, areas: ['dispatch'], toAssign: 0 };
    try {
      renderAt();
      expect(await screen.findByRole('tab', { name: /Leaderboard/ })).toBeInTheDocument();
      expect(screen.queryByRole('tab', { name: /Team board/ })).toBeNull();
      expect(screen.getByText(/you are a dispatcher/)).toBeInTheDocument();
    } finally { Object.assign(team, before); }
  });

  it('asks who receives the work when removing a member', async () => {
    renderAt();
    fireEvent.click(await screen.findByRole('button', { name: 'Remove Sales Sam' }));
    expect(await screen.findByText(/Give the carriers they added to/)).toBeInTheDocument();
    expect(screen.getByText(/Carriers they had before joining/)).toBeInTheDocument();
  });
});

describe('Team permissions', () => {
  const base = { leads: true, sequences: true, invoices: true, reports: true, viewAll: false, editAll: false, deleteCarriers: true, export: true, manageMembers: false, assign: false, overview: false };
  const matrix = { sales_lead: { ...base, overview: true }, sales: { ...base }, dispatch_lead: { ...base, assign: true, overview: true }, dispatcher: { ...base } };

  beforeEach(() => {
    team.team.rolePerms = { ...matrix, sales: { ...base, export: false } };
    team.team.rolePermDefaults = matrix;
    team.me.canOverview = true;
    team.members[1].perms = { ...base, export: false };
    team.members[1].permOverrides = {};
    team.members[2].perms = { ...base, assign: true };
    team.members[2].permOverrides = { assign: true };
  });

  it('opens one member\'s permissions, changes one and puts the role back', async () => {
    renderAt();
    // A member with a change says so on the button; the owner has everything.
    expect(await screen.findByRole('button', { name: 'Permissions for Dispatcher Dee' })).toHaveTextContent('1 changed');
    expect(within(screen.getByText('Owner Olivia', { selector: 'p' }).closest('tr')).getByText('Everything')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Permissions for Sales Sam' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('switch', { name: 'Export to CSV' })).toHaveAttribute('aria-checked', 'false');
    // Dispatch tools are off for a salesperson, so the dispatch permissions are locked.
    expect(within(dialog).getByRole('switch', { name: 'Invoices' })).toBeDisabled();
    fireEvent.click(within(dialog).getByRole('switch', { name: 'See all team carriers' }));
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/members/u-sales', { perms: { viewAll: true } }]));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Done' }));

    fireEvent.click(screen.getByRole('button', { name: 'Permissions for Dispatcher Dee' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Same as Dispatcher' }));
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/members/u-disp', { perms: { assign: null } }]));
  });

  it('shows what each role may do and lets the owner change it', async () => {
    renderAt('/app/team?tab=roles');
    const box = await screen.findByRole('checkbox', { name: 'Export to CSV for Sales' });
    expect(box).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Assign signed carriers for Dispatch team lead' })).toBeChecked();
    fireEvent.click(box);
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/mine', { rolePerms: { sales: { export: true } } }]));
    fireEvent.click(screen.getByRole('button', { name: 'Back to the defaults' }));
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/mine', { rolePerms: matrix }]));
  });

  it('sends the tools picked in the invite form', async () => {
    renderAt();
    fireEvent.change(await screen.findByLabelText(/Email/), { target: { value: 'both@example.test' } });
    const form = screen.getByText('Works in').parentElement;
    fireEvent.click(within(form).getByRole('button', { name: 'Dispatch' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));
    await vi.waitFor(() => expect(calls.post).toContainEqual(['/api/teams/invitations', { email: 'both@example.test', role: 'sales', areas: ['sales', 'dispatch'] }]));
  });
});

describe('Team custom roles', () => {
  const base = { leads: true, sequences: true, invoices: true, reports: true, viewAll: false, editAll: false, deleteCarriers: true, export: true, manageMembers: false, assign: false, overview: false };
  const matrix = { sales_lead: { ...base, overview: true }, sales: { ...base }, dispatch_lead: { ...base, assign: true, overview: true }, dispatcher: { ...base } };
  const closer = { id: 'cr_1', name: 'Closer', base: 'sales', areas: ['sales'], perms: { ...base, export: false }, members: 1 };

  beforeEach(() => {
    team.team.rolePerms = matrix;
    team.team.rolePermDefaults = matrix;
    team.team.customRoles = [closer, { id: 'cr_2', name: 'Opener', base: 'sales', areas: ['sales'], perms: base, members: 0 }];
    team.team.maxCustomRoles = 20;
    team.members[1] = { ...team.members[1], customRole: 'cr_1', roleName: 'Closer', perms: closer.perms, permOverrides: {} };
    team.members[2] = { ...team.members[2], customRole: null, roleName: null, perms: base, permOverrides: {} };
    api.del.mockImplementation(async (url) => { calls.del.push(url); return { ok: true, moved: 1, movedTo: 'Opener', base: 'sales' }; });
    calls.del = [];
  });

  it('lists the team\'s roles, changes a permission of one and creates a new one', async () => {
    renderAt('/app/team?tab=roles');
    expect(await screen.findByText(/works like Sales · 1 member/)).toBeInTheDocument();
    expect(screen.getByText('2 of 20 roles used', { exact: false })).toBeInTheDocument();
    const box = screen.getByRole('checkbox', { name: 'Export to CSV for Closer' });
    expect(box).not.toBeChecked();
    fireEvent.click(box);
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/roles/cr_1', { perms: { export: true } }]));

    fireEvent.click(screen.getByRole('button', { name: 'New role' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/Role name/), { target: { value: 'Night dispatcher' } });
    fireEvent.click(within(dialog).getByLabelText(/Works like/));
    fireEvent.click(screen.getByRole('option', { name: 'Dispatcher' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create role' }));
    await vi.waitFor(() => expect(calls.post).toContainEqual(['/api/teams/roles', { name: 'Night dispatcher', base: 'dispatcher', areas: ['dispatch'] }]));
  });

  it('deletes a role and moves its members to the role picked', async () => {
    renderAt('/app/team?tab=roles');
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Closer' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/1 member has this role/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByLabelText('Move them to'));
    fireEvent.click(screen.getByRole('option', { name: 'Opener' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete role' }));
    await vi.waitFor(() => expect(calls.del).toContain('/api/teams/roles/cr_1?moveTo=cr_2'));
  });

  it('shows the custom role in the Members table and gives one from the Role list', async () => {
    renderAt();
    const sam = await screen.findByRole('combobox', { name: 'Role for Sales Sam' });
    expect(sam).toHaveTextContent('Closer');
    fireEvent.click(screen.getByRole('combobox', { name: 'Role for Dispatcher Dee' }));
    fireEvent.click(screen.getByRole('option', { name: 'Opener' }));
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/members/u-disp', { customRole: 'cr_2' }]));
    fireEvent.click(sam);
    fireEvent.click(screen.getByRole('option', { name: 'Dispatcher' }));
    await vi.waitFor(() => expect(calls.patch).toContainEqual(['/api/teams/members/u-sales', { role: 'dispatcher' }]));
  });
});
