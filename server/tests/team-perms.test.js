import { describe, it, expect } from 'vitest';
import { registerUser, prisma } from './helpers.js';

const uniq = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** A team with an owner and members invited with the given roles: { owner, members: { [key]: user } }. */
async function teamWith(roles) {
  const owner = await registerUser({ name: 'Owner Olivia' });
  expect((await owner.agent.post('/api/teams').send({ name: `Team ${uniq()}` })).status).toBe(201);
  const members = {};
  for (const [key, role, name, areas] of roles) {
    const email = `${key}${uniq()}@example.test`;
    const inv = await owner.agent.post('/api/teams/invitations').send({ email, role, ...(areas ? { areas } : {}) });
    expect(inv.status).toBe(201);
    const u = await registerUser({ email, name });
    expect((await u.agent.post(`/api/teams/invitations/${inv.body.devToken}/accept`)).status).toBe(200);
    members[key] = u;
  }
  return { owner, members };
}

async function carrierFor(user, name, extra = {}) {
  const stage = await prisma.pipelineStage.findUnique({ where: { key: 'lead' } });
  return prisma.carrier.create({ data: { ownerId: user.user.id, stageId: stage.id, companyName: name, ...extra } });
}

const perms = async (u) => (await u.agent.get('/api/auth/me')).body.user.team.perms;

describe('team permissions', () => {
  it('keeps what each role could do before, and gives the owner and managers everything', async () => {
    const { owner, members: { sales, disp, lead, mgr } } = await teamWith([
      ['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee'], ['lead', 'dispatch_lead', 'Lead Lee'], ['mgr', 'manager', 'Manager Max'],
    ]);
    expect(await perms(sales)).toMatchObject({ leads: true, sequences: true, deleteCarriers: true, export: true, viewAll: false, editAll: false, manageMembers: false, assign: false, overview: false });
    expect(await perms(lead)).toMatchObject({ assign: true, overview: true, viewAll: false });
    expect(Object.values(await perms(mgr)).every(Boolean)).toBe(true);
    expect(Object.values(await perms(owner)).every(Boolean)).toBe(true);
    // Someone not in a team has no team object, and nothing is closed to them.
    const solo = await registerUser({ name: 'Solo Sue' });
    expect((await solo.agent.get('/api/auth/me')).body.user.team).toBeNull();
    const mine = await carrierFor(solo, 'Solo Freight');
    expect((await solo.agent.delete(`/api/carriers/${mine.id}`)).status).toBe(200);
    expect((await solo.agent.get('/api/carriers/export.csv')).status).toBe(200);
    expect((await disp.agent.get('/api/teams/overview')).status).toBe(403);
  });

  it('lets only the owner set a role, and the server enforces each permission', async () => {
    const { owner, members: { sales, disp, mgr } } = await teamWith([
      ['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee'], ['mgr', 'manager', 'Manager Max'],
    ]);
    const set = (rolePerms) => owner.agent.patch('/api/teams/mine').send({ rolePerms });
    expect((await mgr.agent.patch('/api/teams/mine').send({ rolePerms: { sales: { export: false } } })).status).toBe(403);
    expect((await owner.agent.patch('/api/teams/mine').send({ rolePerms: { manager: { export: false } } })).status).toBe(400);
    expect((await owner.agent.patch('/api/teams/mine').send({ rolePerms: { sales: { nope: false } } })).status).toBe(400);

    expect((await set({ sales: { deleteCarriers: false, export: false, leads: false, sequences: false }, dispatcher: { invoices: false, reports: false } })).status).toBe(200);
    const mine = (await owner.agent.get('/api/teams/mine')).body;
    expect(mine.team.rolePerms.sales).toMatchObject({ deleteCarriers: false, export: false, leads: false, sequences: false, invoices: true });
    expect(mine.team.rolePerms.dispatcher).toMatchObject({ invoices: false, reports: false, deleteCarriers: true });

    // Sales: no delete (single or bulk), no export, no Find leads, no sequence changes.
    const c = await carrierFor(sales, 'Kept Carrier LLC');
    const del = await sales.agent.delete(`/api/carriers/${c.id}`);
    expect(del.status).toBe(403);
    expect(del.body.code).toBe('PERM_OFF');
    expect((await sales.agent.post('/api/carriers/bulk').send({ action: 'delete', ids: [c.id] })).status).toBe(403);
    expect(await prisma.carrier.count({ where: { id: c.id } })).toBe(1);
    expect((await sales.agent.get('/api/carriers/export.csv')).status).toBe(403);
    expect((await sales.agent.get('/api/lead-generators')).status).toBe(403);
    expect((await sales.agent.post('/api/sequences').send({ name: 'Nope' })).status).toBe(403);
    expect((await sales.agent.get('/api/sequences')).status).toBe(200);
    expect((await sales.agent.patch(`/api/carriers/${c.id}`).send({ notesSummary: 'still mine' })).status).not.toBe(403);
    // Dispatcher: loads stay open, invoices and reports are closed.
    expect((await disp.agent.get('/api/loads')).status).toBe(200);
    expect((await disp.agent.get('/api/invoices')).status).toBe(403);
    expect((await disp.agent.get('/api/reports/profit')).status).toBe(403);
    // The owner and the manager are never limited.
    expect((await mgr.agent.get('/api/invoices')).status).toBe(200);
    expect((await owner.agent.get('/api/carriers/export.csv')).status).toBe(200);

    // Turning a permission back on opens it again; a role left out of the request keeps its settings.
    expect((await set({ sales: { deleteCarriers: true } })).status).toBe(200);
    expect((await sales.agent.delete(`/api/carriers/${c.id}`)).status).toBe(200);
    expect((await disp.agent.get('/api/invoices')).status).toBe(403);
  });

  it('changes one member without changing the role, and clears the change when the role changes', async () => {
    const { owner, members: { a, b, mgr } } = await teamWith([
      ['a', 'sales', 'Sales Ann'], ['b', 'sales', 'Sales Bob'], ['mgr', 'manager', 'Manager Max'],
    ]);
    const edit = (who, target, body) => who.agent.patch(`/api/teams/members/${target.user.id}`).send(body);
    expect((await edit(a, b, { perms: { export: false } })).status).toBe(403);
    expect((await edit(a, a, { perms: { viewAll: true } })).status).toBe(403);
    expect((await edit(owner, mgr, { perms: { export: false } })).status).toBe(400);
    // Member management stays with the owner.
    expect((await edit(mgr, a, { perms: { manageMembers: true } })).status).toBe(403);

    const off = await edit(mgr, a, { perms: { export: false } });
    expect(off.status).toBe(200);
    expect(off.body.member.perms.export).toBe(false);
    expect(off.body.member.permOverrides).toEqual({ export: false });
    expect((await a.agent.get('/api/carriers/export.csv')).status).toBe(403);
    expect((await b.agent.get('/api/carriers/export.csv')).status).toBe(200);
    // null follows the role again.
    expect((await edit(mgr, a, { perms: { export: null } })).body.member.permOverrides).toEqual({});
    expect((await a.agent.get('/api/carriers/export.csv')).status).toBe(200);

    // The owner lets Ann invite people and see the team numbers.
    expect((await a.agent.post('/api/teams/invitations').send({ email: `x${uniq()}@example.test`, role: 'sales' })).status).toBe(403);
    expect((await edit(owner, a, { perms: { manageMembers: true, overview: true } })).status).toBe(200);
    expect((await a.agent.post('/api/teams/invitations').send({ email: `x${uniq()}@example.test`, role: 'sales' })).status).toBe(201);
    expect((await a.agent.post('/api/teams/invitations').send({ email: `y${uniq()}@example.test`, role: 'manager' })).status).toBe(403);
    const ov = await a.agent.get('/api/teams/overview');
    expect(ov.status).toBe(200);
    expect(ov.body.rows.map((r) => r.userId)).toEqual([a.user.id]);

    // A new role starts from that role's permissions.
    const moved = await edit(owner, a, { role: 'dispatcher' });
    expect(moved.body.member.permOverrides).toEqual({});
    expect(moved.body.member.perms.manageMembers).toBe(true); // the older switch stays until it is turned off
    expect((await edit(owner, a, { canManageMembers: false })).body.member.perms.manageMembers).toBe(false);
  });

  it('see all and change others: reading and writing follow the two permissions', async () => {
    const { owner, members: { a, b } } = await teamWith([['a', 'sales', 'Sales Ann'], ['b', 'sales', 'Sales Bob']]);
    const c = await carrierFor(b, 'Bob Trucking');
    const edit = (body) => owner.agent.patch(`/api/teams/members/${a.user.id}`).send(body);
    expect((await a.agent.get(`/api/carriers/${c.id}`)).status).toBe(404);

    // Change others without seeing them does nothing.
    expect((await edit({ perms: { editAll: true } })).status).toBe(200);
    expect((await a.agent.get(`/api/carriers/${c.id}`)).status).toBe(404);
    expect((await a.agent.patch(`/api/carriers/${c.id}`).send({ companyName: 'Hacked' })).status).toBe(404);

    // Seeing only: read, no write.
    expect((await edit({ perms: { editAll: false, viewAll: true } })).status).toBe(200);
    expect((await a.agent.get(`/api/carriers/${c.id}`)).status).toBe(200);
    expect((await a.agent.patch(`/api/carriers/${c.id}`).send({ companyName: 'Changed' })).status).toBe(403);

    // Both: read and write. The other member still sees only their own.
    expect((await edit({ perms: { editAll: true } })).status).toBe(200);
    expect((await a.agent.patch(`/api/carriers/${c.id}`).send({ companyName: 'Bob Trucking Inc' })).status).toBe(200);
    const mineA = await carrierFor(a, 'Ann Freight');
    expect((await b.agent.get(`/api/carriers/${mineA.id}`)).status).toBe(404);

    // Set for the whole role, the same holds for Bob; another team never sees any of it.
    expect((await owner.agent.patch('/api/teams/mine').send({ rolePerms: { sales: { viewAll: true } } })).status).toBe(200);
    expect((await b.agent.get(`/api/carriers/${mineA.id}`)).status).toBe(200);
    expect((await b.agent.patch(`/api/carriers/${mineA.id}`).send({ companyName: 'No' })).status).toBe(403);
    const other = await teamWith([['x', 'sales', 'Other Oz']]);
    await other.owner.agent.patch('/api/teams/mine').send({ rolePerms: { sales: { viewAll: true, editAll: true } } });
    expect((await other.members.x.agent.get(`/api/carriers/${c.id}`)).status).toBe(404);
    expect((await other.owner.agent.get(`/api/carriers/${c.id}`)).status).toBe(404);
  });

  it('assign permission opens To assign, and an invitation can carry both work areas', async () => {
    const { owner, members: { both, disp } } = await teamWith([
      ['both', 'sales', 'Both Bea', ['sales', 'dispatch']], ['disp', 'dispatcher', 'Dispatcher Dee'],
    ]);
    expect((await both.agent.get('/api/auth/me')).body.user.team).toMatchObject({ role: 'sales', areas: ['sales', 'dispatch'] });
    expect((await both.agent.get('/api/loads')).status).toBe(200);
    expect((await both.agent.get('/api/lead-generators')).status).toBe(200);

    expect((await disp.agent.get('/api/teams/handoffs')).status).toBe(403);
    expect((await owner.agent.patch(`/api/teams/members/${disp.user.id}`).send({ perms: { assign: true } })).status).toBe(200);
    expect((await disp.agent.get('/api/teams/handoffs')).status).toBe(200);
    const c = await carrierFor(both, 'Signed Carrier Co', { handoffStatus: 'pending', handoffAt: new Date() });
    const give = await disp.agent.post(`/api/teams/handoffs/${c.id}/assign`).send({ userId: disp.user.id });
    expect(give.status).toBe(200);
    expect(give.body.carrier.assignedToId).toBe(disp.user.id);
  });
});
