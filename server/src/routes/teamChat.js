import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, badRequest, forbidden, notFound } from '../lib/errors.js';
import { parse, z } from '../lib/validate.js';
import { memberAreas } from '../lib/teamAreas.js';
import { requireAuth, avatarUrl } from '../middleware/auth.js';

/**
 * Team chat: messages between the members of one team. Channels:
 * - "team": every member;
 * - "sales" and "dispatch": the members who have that work area (the owner and managers have both);
 * - "dm:<userId>:<userId>" (ids sorted): a private conversation between two members.
 * Every read and write checks the caller's membership, so a person who leaves the team loses the chat with it, and
 * nobody outside a team has one.
 */
const r = Router();
r.use(requireAuth);

const GROUPS = [
  { id: 'team', name: 'Everyone', area: null },
  { id: 'sales', name: 'Sales', area: 'sales', tools: 'Leads & sales' },
  { id: 'dispatch', name: 'Dispatch', area: 'dispatch', tools: 'Dispatch' },
];
const PAGE = 50;
const MAX_BODY = 2000;

const dmId = (a, b) => `dm:${[a, b].sort().join(':')}`;
const dmPeer = (channel, me) => {
  const [, a, b] = channel.split(':');
  return a === me ? b : a;
};

async function membership(req) {
  const m = await prisma.teamMember.findUnique({ where: { userId: req.user.id } });
  if (!m) throw notFound('Team chat is for teams. Create a team or accept an invitation first.');
  return m;
}

/** The group channels a membership may use. */
const groupsFor = (m) => GROUPS.filter((g) => !g.area || memberAreas(m).includes(g.area));

/** Check that `channel` is one the member may use; returns it. */
async function openChannel(m, channel) {
  if (GROUPS.some((g) => g.id === channel)) {
    if (!groupsFor(m).some((g) => g.id === channel)) throw forbidden('This channel is for another side of the team');
    return channel;
  }
  const parts = String(channel).split(':');
  if (parts.length !== 3 || parts[0] !== 'dm' || !parts.includes(m.userId) || parts[1] === parts[2]) throw badRequest('Unknown channel');
  const peer = dmPeer(channel, m.userId);
  if (channel !== dmId(m.userId, peer)) throw badRequest('Unknown channel');
  if (!(await prisma.teamMember.findFirst({ where: { teamId: m.teamId, userId: peer }, select: { id: true } }))) throw notFound('That person is not in your team');
  return channel;
}

/** Where clause for every message the member may read. */
const readable = (m) => ({
  teamId: m.teamId,
  OR: [{ channel: { in: groupsFor(m).map((g) => g.id) } }, { channel: { startsWith: 'dm:' }, AND: [{ channel: { contains: m.userId } }] }],
});

/** Unread messages per channel: the ones other people wrote after the member last read the channel. */
async function unreadByChannel(m) {
  const [reads, latest] = await Promise.all([
    prisma.teamChatRead.findMany({ where: { userId: m.userId, teamId: m.teamId } }),
    prisma.teamMessage.groupBy({ by: ['channel'], where: { ...readable(m), userId: { not: m.userId } }, _max: { createdAt: true } }),
  ]);
  const readAt = Object.fromEntries(reads.map((x) => [x.channel, x.readAt]));
  const out = {};
  for (const row of latest) {
    // A message sent to a former teammate's id is not this member's to read.
    if (row.channel.startsWith('dm:') && !row.channel.split(':').includes(m.userId)) continue;
    const since = readAt[row.channel];
    if (since && row._max.createdAt <= since) continue;
    out[row.channel] = await prisma.teamMessage.count({ where: { teamId: m.teamId, channel: row.channel, userId: { not: m.userId }, ...(since ? { createdAt: { gt: since } } : {}) } });
  }
  return out;
}

const shape = (x) => ({ id: x.id, channel: x.channel, userId: x.userId, name: x.user?.name || 'Former member', avatarUrl: x.user ? avatarUrl(x.user) : null, body: x.body, createdAt: x.createdAt });
const withUser = { user: { select: { id: true, name: true, avatarPath: true, updatedAt: true } } };

/** The member's channels with unread counts and the last message of each, plus the people they can write to. */
r.get('/channels', ah(async (req, res) => {
  const m = await membership(req);
  const [members, unread, team] = await Promise.all([
    prisma.teamMember.findMany({ where: { teamId: m.teamId }, include: withUser, orderBy: { joinedAt: 'asc' } }),
    unreadByChannel(m),
    prisma.team.findUnique({ where: { id: m.teamId }, select: { name: true } }),
  ]);
  const groups = groupsFor(m).map((g) => ({ id: g.id, kind: 'group', name: g.id === 'team' ? team.name : g.name, hint: g.id === 'team' ? 'Everyone in the team' : `Members with the ${g.tools} tools` }));
  const direct = members.filter((x) => x.userId !== m.userId).map((x) => ({ id: dmId(m.userId, x.userId), kind: 'direct', name: x.user.name, userId: x.userId, role: x.role, avatarUrl: avatarUrl(x.user) }));
  const channels = [...groups, ...direct];
  const last = await Promise.all(channels.map((c) => prisma.teamMessage.findFirst({ where: { teamId: m.teamId, channel: c.id }, orderBy: { createdAt: 'desc' }, include: withUser })));
  res.json({
    me: req.user.id,
    channels: channels.map((c, i) => ({ ...c, unread: unread[c.id] || 0, last: last[i] ? { body: last[i].body.slice(0, 140), at: last[i].createdAt, name: last[i].user?.name || 'Former member', mine: last[i].userId === m.userId } : null })),
    unread: Object.values(unread).reduce((n, x) => n + x, 0),
  });
}));

/** Unread total, for the menu badge. */
r.get('/unread', ah(async (req, res) => {
  const m = await prisma.teamMember.findUnique({ where: { userId: req.user.id } });
  if (!m) return res.json({ count: 0 });
  res.json({ count: Object.values(await unreadByChannel(m)).reduce((n, x) => n + x, 0) });
}));

/** A page of a channel's messages, oldest first. `before` (a message id) loads the page before it. */
r.get('/messages', ah(async (req, res) => {
  const m = await membership(req);
  const q = parse(z.object({ channel: z.string().min(1).max(80), before: z.string().max(60).optional() }), req.query);
  const channel = await openChannel(m, q.channel);
  let cut = null;
  if (q.before) {
    const b = await prisma.teamMessage.findFirst({ where: { id: q.before, teamId: m.teamId, channel }, select: { createdAt: true } });
    if (b) cut = b.createdAt;
  }
  const rows = await prisma.teamMessage.findMany({
    where: { teamId: m.teamId, channel, ...(cut ? { createdAt: { lt: cut } } : {}) },
    orderBy: { createdAt: 'desc' }, take: PAGE + 1, include: withUser,
  });
  res.json({ channel, hasMore: rows.length > PAGE, items: rows.slice(0, PAGE).reverse().map(shape) });
}));

r.post('/messages', ah(async (req, res) => {
  const m = await membership(req);
  const body = parse(z.object({ channel: z.string().min(1).max(80), body: z.string().trim().min(1, 'Write a message first').max(MAX_BODY, `Keep a message under ${MAX_BODY} characters`) }), req.body);
  const channel = await openChannel(m, body.channel);
  const msg = await prisma.teamMessage.create({ data: { teamId: m.teamId, channel, userId: m.userId, body: body.body }, include: withUser });
  // Writing in a channel means you have read it.
  await markRead(m, channel, msg.createdAt);
  res.status(201).json({ message: shape(msg) });
}));

async function markRead(m, channel, at = new Date()) {
  await prisma.teamChatRead.upsert({
    where: { userId_teamId_channel: { userId: m.userId, teamId: m.teamId, channel } },
    create: { userId: m.userId, teamId: m.teamId, channel, readAt: at },
    update: { readAt: at },
  });
}

r.post('/read', ah(async (req, res) => {
  const m = await membership(req);
  const { channel } = parse(z.object({ channel: z.string().min(1).max(80) }), req.body);
  await markRead(m, await openChannel(m, channel));
  res.json({ ok: true });
}));

/** The writer takes back their own message; the owner and managers can remove any message in a group channel. */
r.delete('/messages/:id', ah(async (req, res) => {
  const m = await membership(req);
  const msg = await prisma.teamMessage.findFirst({ where: { id: String(req.params.id), teamId: m.teamId } });
  if (!msg) throw notFound('Message not found');
  const lead = (m.role === 'owner' || m.role === 'manager') && !msg.channel.startsWith('dm:');
  if (msg.userId !== m.userId && !lead) throw forbidden('You can only delete your own messages');
  if (msg.userId === m.userId) await openChannel(m, msg.channel);
  await prisma.teamMessage.delete({ where: { id: msg.id } });
  res.json({ ok: true });
}));

export default r;
