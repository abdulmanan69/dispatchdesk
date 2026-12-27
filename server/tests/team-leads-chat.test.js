import { describe, it, expect } from 'vitest';
import { registerUser, prisma } from './helpers.js';

const uniq = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** A team with an owner and members invited with the given roles: { owner, members: { [key]: user } }. */
async function teamWith(roles) {
  const owner = await registerUser({ name: 'Owner Olivia' });
  expect((await owner.agent.post('/api/teams').send({ name: `Team ${uniq()}` })).status).toBe(201);
  const members = {};
  for (const [key, role, name] of roles) {
    const email = `${key}${uniq()}@example.test`;
    const inv = await owner.agent.post('/api/teams/invitations').send({ email, role });
    expect(inv.status).toBe(201);
    const u = await registerUser({ email, name });
    expect((await u.agent.post(`/api/teams/invitations/${inv.body.devToken}/accept`)).status).toBe(200);
    members[key] = u;
  }
  return { owner, members };
}

async function carrierFor(user, name, extra = {}) {
  const stage = await prisma.pipelineStage.findUnique({ where: { key: 'opportunity' } });
  return prisma.carrier.create({ data: { ownerId: user.user.id, stageId: stage.id, companyName: name, ...extra } });
}

const ROLES = [
  ['slead', 'sales_lead', 'Lead Lena'], ['sales', 'sales', 'Sales Sam'],
  ['dlead', 'dispatch_lead', 'Lead Dan'], ['disp', 'dispatcher', 'Dispatcher Dee'], ['mgr', 'manager', 'Manager Max'],
];

describe('teams: sales and dispatch team leads', () => {
  it('gives each lead their own side: carriers, overview and the To assign list', async () => {
    const { owner, members: { slead, sales, dlead, disp, mgr } } = await teamWith(ROLES);
    expect((await slead.agent.get('/api/auth/me')).body.user.team).toMatchObject({ role: 'sales_lead', areas: ['sales'] });
    expect((await dlead.agent.get('/api/auth/me')).body.user.team).toMatchObject({ role: 'dispatch_lead', areas: ['dispatch'] });

    const sc = await carrierFor(sales, 'Sales Side Carrier');
    const dc = await carrierFor(disp, 'Dispatch Side Carrier');
    const oc = await carrierFor(owner, 'Owner Carrier');
    const mc = await carrierFor(mgr, 'Manager Carrier');

    // The sales lead reads and edits a salesperson's carrier, not a dispatcher's, the manager's or the owner's.
    expect((await slead.agent.get(`/api/carriers/${sc.id}`)).status).toBe(200);
    expect((await slead.agent.patch(`/api/carriers/${sc.id}`).send({ contactName: 'Pat' })).status).toBe(200);
    for (const c of [dc, oc, mc]) expect((await slead.agent.get(`/api/carriers/${c.id}`)).status).toBe(404);
    // The dispatch lead: the other way round.
    expect((await dlead.agent.get(`/api/carriers/${dc.id}`)).status).toBe(200);
    for (const c of [sc, oc, mc]) expect((await dlead.agent.get(`/api/carriers/${c.id}`)).status).toBe(404);
    // A plain member still sees only their own.
    expect((await sales.agent.get(`/api/carriers/${dc.id}`)).status).toBe(404);
    expect((await disp.agent.get(`/api/carriers/${sc.id}`)).status).toBe(404);

    // Team scope in the list is the lead's side.
    const list = await slead.agent.get('/api/carriers').query({ scope: 'team' });
    expect(list.body.items.map((c) => c.companyName)).toEqual(['Sales Side Carrier']);

    // Overview: each lead gets the members of their side; plain members get none.
    const so = await slead.agent.get('/api/teams/overview');
    expect(so.status).toBe(200);
    expect(so.body.side).toBe('sales');
    expect(so.body.rows.map((x) => x.name).sort()).toEqual(['Lead Lena', 'Sales Sam']);
    const dov = await dlead.agent.get('/api/teams/overview');
    expect(dov.body.rows.map((x) => x.name).sort()).toEqual(['Dispatcher Dee', 'Lead Dan']);
    expect((await sales.agent.get('/api/teams/overview')).status).toBe(403);
    expect((await owner.agent.get('/api/teams/overview')).body.rows).toHaveLength(6);

    // To assign belongs to the dispatch lead (with the owner and managers), not the sales lead.
    expect((await slead.agent.get('/api/teams/handoffs')).status).toBe(403);
    const signedStage = await prisma.pipelineStage.findUnique({ where: { key: 'customer' } });
    await prisma.carrier.update({ where: { id: sc.id }, data: { stageId: signedStage.id } });
    expect((await sales.agent.post(`/api/teams/handoffs/${sc.id}`)).body.status).toBe('pending');
    const waiting = await dlead.agent.get('/api/teams/handoffs');
    expect(waiting.status).toBe(200);
    expect(waiting.body.pending.map((c) => c.id)).toEqual([sc.id]);
    // The dispatch lead opens the waiting carrier, hands it to a dispatcher, and keeps it in view after that.
    expect((await dlead.agent.get(`/api/carriers/${sc.id}`)).status).toBe(200);
    expect((await dlead.agent.post(`/api/teams/handoffs/${sc.id}/assign`).send({ userId: disp.user.id })).status).toBe(200);
    expect((await dlead.agent.get(`/api/carriers/${sc.id}`)).status).toBe(200);
    expect((await disp.agent.get(`/api/carriers/${sc.id}`)).status).toBe(200);
    // The overview counts the transfer: one for the team, on the salesperson's side and on the dispatcher's.
    const ov = (await owner.agent.get('/api/teams/overview')).body;
    expect(ov.transferred).toBe(1);
    expect(ov.rows.find((x) => x.name === 'Sales Sam').sales.handed).toBe(1);
    expect(ov.rows.find((x) => x.name === 'Dispatcher Dee').dispatch.received).toBe(1);
    expect((await dlead.agent.get('/api/teams/overview')).body.transferred).toBe(1);
    const dlist = await dlead.agent.get('/api/carriers').query({ scope: 'team' });
    expect(dlist.body.items.map((c) => c.companyName).sort()).toEqual(['Dispatch Side Carrier', 'Sales Side Carrier']);
  });

  it('keeps the team lead roles with the owner', async () => {
    const { owner, members: { sales, mgr, slead } } = await teamWith([['sales', 'sales', 'Sales Sam'], ['mgr', 'manager', 'Manager Max'], ['slead', 'sales_lead', 'Lead Lena']]);
    // A manager cannot make, unmake, invite or remove a team lead; the owner can.
    expect((await mgr.agent.patch(`/api/teams/members/${sales.user.id}`).send({ role: 'sales_lead' })).status).toBe(403);
    expect((await mgr.agent.patch(`/api/teams/members/${slead.user.id}`).send({ role: 'sales' })).status).toBe(403);
    expect((await mgr.agent.post('/api/teams/invitations').send({ email: `x${uniq()}@example.test`, role: 'dispatch_lead' })).status).toBe(403);
    expect((await mgr.agent.delete(`/api/teams/members/${slead.user.id}`)).status).toBe(403);
    // A team lead does not change roles or team settings.
    expect((await slead.agent.patch(`/api/teams/members/${sales.user.id}`).send({ role: 'dispatcher' })).status).toBe(403);
    expect((await slead.agent.patch('/api/teams/mine').send({ name: 'Mine now' })).status).toBe(403);
    const up = await owner.agent.patch(`/api/teams/members/${sales.user.id}`).send({ role: 'dispatch_lead' });
    expect(up.status).toBe(200);
    expect(up.body.member).toMatchObject({ role: 'dispatch_lead', areas: ['dispatch'] });
  });
});

describe('team chat', () => {
  it('is for team members only', async () => {
    const solo = await registerUser();
    expect((await solo.agent.get('/api/team-chat/channels')).status).toBe(404);
    expect((await solo.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'hi' })).status).toBe(404);
    expect((await solo.agent.get('/api/team-chat/unread')).body).toEqual({ count: 0 });
  });

  it('has a channel for everyone, one per side, and private messages', async () => {
    const { owner, members: { sales, disp } } = await teamWith([['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee']]);
    const ids = async (u) => (await u.agent.get('/api/team-chat/channels')).body.channels.map((c) => c.id);
    const dm = (a, b) => `dm:${[a.user.id, b.user.id].sort().join(':')}`;
    expect(await ids(owner)).toEqual(['team', 'sales', 'dispatch', dm(owner, sales), dm(owner, disp)]);
    expect(await ids(sales)).toEqual(['team', 'sales', dm(sales, owner), dm(sales, disp)]);
    expect(await ids(disp)).toEqual(['team', 'dispatch', dm(disp, owner), dm(disp, sales)]);

    // Everyone channel: all three read it, and the others get an unread count.
    expect((await owner.agent.post('/api/team-chat/messages').send({ channel: 'team', body: '  Morning all  ' })).status).toBe(201);
    expect((await sales.agent.get('/api/team-chat/unread')).body.count).toBe(1);
    expect((await owner.agent.get('/api/team-chat/unread')).body.count).toBe(0);
    const read = await sales.agent.get('/api/team-chat/messages').query({ channel: 'team' });
    expect(read.body.items.map((x) => [x.name, x.body])).toEqual([['Owner Olivia', 'Morning all']]);
    expect((await sales.agent.post('/api/team-chat/read').send({ channel: 'team' })).status).toBe(200);
    expect((await sales.agent.get('/api/team-chat/unread')).body.count).toBe(0);

    // A side channel is closed to the other side.
    expect((await sales.agent.post('/api/team-chat/messages').send({ channel: 'sales', body: 'Two signed today' })).status).toBe(201);
    expect((await disp.agent.get('/api/team-chat/messages').query({ channel: 'sales' })).status).toBe(403);
    expect((await disp.agent.post('/api/team-chat/messages').send({ channel: 'sales', body: 'x' })).status).toBe(403);
    expect((await disp.agent.get('/api/team-chat/unread')).body.count).toBe(1); // only the Everyone message

    // A private message reaches only the two people in it.
    const ch = dm(sales, disp);
    expect((await sales.agent.post('/api/team-chat/messages').send({ channel: ch, body: 'Call me about Riverbend' })).status).toBe(201);
    expect((await disp.agent.get('/api/team-chat/messages').query({ channel: ch })).body.items).toHaveLength(1);
    expect((await owner.agent.get('/api/team-chat/messages').query({ channel: ch })).status).toBe(400);
    expect((await owner.agent.get('/api/team-chat/unread')).body.count).toBe(1); // the sales message, not the private one
    const mine = (await disp.agent.get('/api/team-chat/channels')).body.channels.find((c) => c.id === ch);
    expect(mine).toMatchObject({ kind: 'direct', name: 'Sales Sam', unread: 1 });
    expect(mine.last).toMatchObject({ body: 'Call me about Riverbend', mine: false });

    // Empty and oversized messages are refused.
    expect((await sales.agent.post('/api/team-chat/messages').send({ channel: 'team', body: '   ' })).status).toBe(400);
    expect((await sales.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'x'.repeat(2001) })).status).toBe(400);

    // Deleting: your own message, or (owner and managers) any message in a group channel.
    const msg = (await sales.agent.get('/api/team-chat/messages').query({ channel: 'sales' })).body.items[0];
    expect((await disp.agent.delete(`/api/team-chat/messages/${msg.id}`)).status).toBe(403);
    expect((await owner.agent.delete(`/api/team-chat/messages/${msg.id}`)).status).toBe(200);
    const priv = (await disp.agent.get('/api/team-chat/messages').query({ channel: ch })).body.items[0];
    expect((await owner.agent.delete(`/api/team-chat/messages/${priv.id}`)).status).toBe(403);
  });

  it('closes with the membership and never crosses teams', async () => {
    const a = await teamWith([['sales', 'sales', 'Sales Sam']]);
    const b = await teamWith([['sales', 'sales', 'Other Sam']]);
    await a.owner.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'Team A only' });
    expect((await b.owner.agent.get('/api/team-chat/messages').query({ channel: 'team' })).body.items).toEqual([]);
    // No private channel with someone from another team.
    const cross = `dm:${[a.owner.user.id, b.owner.user.id].sort().join(':')}`;
    expect((await a.owner.agent.post('/api/team-chat/messages').send({ channel: cross, body: 'hi' })).status).toBe(404);
    // A removed member loses the chat.
    expect((await a.owner.agent.delete(`/api/teams/members/${a.members.sales.user.id}`)).status).toBe(200);
    expect((await a.members.sales.agent.get('/api/team-chat/messages').query({ channel: 'team' })).status).toBe(404);
  });

  it('shows who a message reached and who read it, and when a teammate was last seen', async () => {
    const { owner, members: { sales, disp } } = await teamWith([['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee']]);
    // Nobody but the owner has opened the app yet.
    await prisma.teamMember.updateMany({ where: { userId: { in: [sales.user.id, disp.user.id] } }, data: { chatSeenAt: null } });
    const sent = (await owner.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'Stand-up at nine' })).body.message;
    let rc = (await owner.agent.get('/api/team-chat/messages').query({ channel: 'team' })).body.receipts;
    expect(rc.map((x) => x.name).sort()).toEqual(['Dispatcher Dee', 'Sales Sam']);
    expect(rc.every((x) => !x.readAt && !x.seenAt && !x.online)).toBe(true);

    // The salesperson's app asks for news: delivered to them, with who wrote and what for the browser notification.
    const news = (await sales.agent.get('/api/team-chat/unread')).body;
    expect(news).toMatchObject({ count: 1, latest: { id: sent.id, channel: 'team', name: 'Owner Olivia', body: 'Stand-up at nine', group: null } });
    // Then they open the channel: read.
    expect((await sales.agent.post('/api/team-chat/read').send({ channel: 'team' })).status).toBe(200);
    const delta = (await owner.agent.get('/api/team-chat/messages').query({ channel: 'team', after: sent.createdAt })).body;
    expect(delta.items).toEqual([]);
    rc = Object.fromEntries(delta.receipts.map((x) => [x.name, x]));
    expect(new Date(rc['Sales Sam'].readAt) >= new Date(sent.createdAt)).toBe(true);
    expect(rc['Sales Sam'].online).toBe(true);
    expect(rc['Dispatcher Dee']).toMatchObject({ readAt: null, seenAt: null, online: false });

    // Only what is new comes back when the page asks with a time.
    await sales.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'On my way' });
    const fresh = (await owner.agent.get('/api/team-chat/messages').query({ channel: 'team', after: sent.createdAt })).body.items;
    expect(fresh.map((x) => x.body)).toEqual(['On my way']);

    // The list of people carries online and last seen.
    const people = (await owner.agent.get('/api/team-chat/channels')).body.channels.filter((c) => c.kind === 'direct');
    expect(people.find((c) => c.name === 'Sales Sam')).toMatchObject({ online: true });
    expect(people.find((c) => c.name === 'Dispatcher Dee')).toMatchObject({ online: false, seenAt: null });
  });

  it('lets a member make a group that only its people read', async () => {
    const { owner, members: { sales, disp, mgr } } = await teamWith([['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee'], ['mgr', 'manager', 'Manager Max']]);
    const outsider = await registerUser();
    expect((await sales.agent.post('/api/team-chat/groups').send({ name: 'Georgia reefers', memberIds: [] })).status).toBe(400);
    expect((await sales.agent.post('/api/team-chat/groups').send({ name: 'Georgia reefers', memberIds: [outsider.user.id] })).status).toBe(400);
    const made = await sales.agent.post('/api/team-chat/groups').send({ name: 'Georgia reefers', memberIds: [disp.user.id, outsider.user.id] });
    expect(made.status).toBe(201);
    const ch = made.body.group.channel;
    const row = async (u) => (await u.agent.get('/api/team-chat/channels')).body.channels.find((c) => c.id === ch);
    expect(await row(sales)).toMatchObject({ kind: 'group', custom: true, name: 'Georgia reefers', canManage: true });
    expect((await row(sales)).memberIds.sort()).toEqual([sales.user.id, disp.user.id].sort());
    expect(await row(disp)).toMatchObject({ canManage: false });
    // The owner and the manager are not in it: they do not see it and cannot read or write it.
    expect(await row(owner)).toBeUndefined();
    expect((await owner.agent.get('/api/team-chat/messages').query({ channel: ch })).status).toBe(404);
    expect((await mgr.agent.post('/api/team-chat/messages').send({ channel: ch, body: 'x' })).status).toBe(404);

    expect((await sales.agent.post('/api/team-chat/messages').send({ channel: ch, body: 'Two reefers free Monday' })).status).toBe(201);
    expect((await disp.agent.get('/api/team-chat/unread')).body).toMatchObject({ count: 1, latest: { group: 'Georgia reefers', body: 'Two reefers free Monday' } });
    expect((await owner.agent.get('/api/team-chat/unread')).body.count).toBe(0);
    const rc = (await sales.agent.get('/api/team-chat/messages').query({ channel: ch })).body.receipts;
    expect(rc.map((x) => x.name)).toEqual(['Dispatcher Dee']);

    // Only the maker changes it; adding the manager lets the manager in.
    const gid = made.body.group.id;
    expect((await disp.agent.patch(`/api/team-chat/groups/${gid}`).send({ name: 'Mine' })).status).toBe(403);
    expect((await sales.agent.patch(`/api/team-chat/groups/${gid}`).send({ name: 'Southeast reefers', memberIds: [disp.user.id, mgr.user.id] })).status).toBe(200);
    expect(await row(mgr)).toMatchObject({ name: 'Southeast reefers', canManage: true });
    // Leaving closes it for that person; deleting removes its messages.
    expect((await disp.agent.post(`/api/team-chat/groups/${gid}/leave`)).status).toBe(200);
    expect(await row(disp)).toBeUndefined();
    expect((await disp.agent.get('/api/team-chat/messages').query({ channel: ch })).status).toBe(404);
    expect((await mgr.agent.delete(`/api/team-chat/groups/${gid}`)).status).toBe(200);
    expect(await prisma.teamMessage.count({ where: { channel: ch } })).toBe(0);
    expect(await row(sales)).toBeUndefined();
  });

  it('deletes a message for me, or for everyone in the first 15 minutes', async () => {
    const { owner, members: { sales, disp } } = await teamWith([['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee']]);
    const dm = `dm:${[sales.user.id, disp.user.id].sort().join(':')}`;
    const say = async (u, channel, body) => (await u.agent.post('/api/team-chat/messages').send({ channel, body })).body.message;
    const bodies = async (u, channel) => (await u.agent.get('/api/team-chat/messages').query({ channel })).body.items.map((x) => x.body);
    const a = await say(sales, dm, 'First');
    const b = await say(sales, dm, 'Second');

    // For me: gone for the dispatcher only, also from the list row and the unread count.
    expect((await disp.agent.get('/api/team-chat/unread')).body.count).toBe(2);
    expect((await disp.agent.delete(`/api/team-chat/messages/${b.id}`).query({ for: 'me' })).body).toEqual({ ok: true, for: 'me' });
    expect(await bodies(disp, dm)).toEqual(['First']);
    expect(await bodies(sales, dm)).toEqual(['First', 'Second']);
    expect((await disp.agent.get('/api/team-chat/unread')).body.count).toBe(1);
    expect((await disp.agent.get('/api/team-chat/channels')).body.channels.find((c) => c.id === dm).last.body).toBe('First');
    // Not somebody else's conversation.
    expect((await owner.agent.delete(`/api/team-chat/messages/${a.id}`).query({ for: 'me' })).status).toBe(400);

    // For everyone: the writer, inside 15 minutes; never the other person.
    expect((await disp.agent.delete(`/api/team-chat/messages/${a.id}`).query({ for: 'everyone' })).status).toBe(403);
    await prisma.teamMessage.update({ where: { id: b.id }, data: { createdAt: new Date(Date.now() - 16 * 60_000) } });
    expect((await sales.agent.delete(`/api/team-chat/messages/${b.id}`).query({ for: 'everyone' })).status).toBe(400);
    expect((await sales.agent.delete(`/api/team-chat/messages/${b.id}`).query({ for: 'me' })).status).toBe(200);
    expect((await sales.agent.delete(`/api/team-chat/messages/${a.id}`).query({ for: 'everyone' })).status).toBe(200);
    expect(await bodies(disp, dm)).toEqual([]);

    // The owner removes an old message of the team channel at any time.
    const old = await say(sales, 'team', 'Old news');
    await prisma.teamMessage.update({ where: { id: old.id }, data: { createdAt: new Date(Date.now() - 60 * 60_000) } });
    expect((await owner.agent.delete(`/api/team-chat/messages/${old.id}`)).status).toBe(200);
  });

  it('replies to a message and shows who is typing', async () => {
    const { owner, members: { sales, disp } } = await teamWith([['sales', 'sales', 'Sales Sam'], ['disp', 'dispatcher', 'Dispatcher Dee']]);
    const first = (await owner.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'Who takes the Macon load?' })).body.message;
    expect(first.reply).toBeNull();
    const answer = await disp.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'I do', replyTo: first.id });
    expect(answer.status).toBe(201);
    expect(answer.body.message.reply).toEqual({ id: first.id, name: 'Owner Olivia', body: 'Who takes the Macon load?' });
    // A reply stays inside its conversation.
    expect((await sales.agent.post('/api/team-chat/messages').send({ channel: 'sales', body: 'x', replyTo: first.id })).status).toBe(400);
    // When the first message is deleted, the reply says so.
    expect((await owner.agent.delete(`/api/team-chat/messages/${first.id}`)).status).toBe(200);
    const list = (await sales.agent.get('/api/team-chat/messages').query({ channel: 'team' })).body.items;
    expect(list.map((x) => [x.body, x.reply])).toEqual([['I do', { id: first.id, gone: true }]]);

    // Typing: the others see it in that channel only, and it ends when the message is sent.
    const typing = async (u, channel) => Object.fromEntries((await u.agent.get('/api/team-chat/messages').query({ channel })).body.receipts.map((x) => [x.name, x.typing]));
    expect((await sales.agent.post('/api/team-chat/typing').send({ channel: 'team' })).status).toBe(200);
    expect((await disp.agent.post('/api/team-chat/typing').send({ channel: 'sales' })).status).toBe(403);
    expect(await typing(owner, 'team')).toEqual({ 'Sales Sam': true, 'Dispatcher Dee': false });
    expect((await typing(owner, 'sales'))['Sales Sam']).toBe(false);
    await sales.agent.post('/api/team-chat/messages').send({ channel: 'team', body: 'Done typing' });
    expect((await typing(owner, 'team'))['Sales Sam']).toBe(false);
  });
});
