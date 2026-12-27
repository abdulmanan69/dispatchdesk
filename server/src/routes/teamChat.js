import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, badRequest, forbidden, notFound } from '../lib/errors.js';
import { parse, z } from '../lib/validate.js';
import { memberAreas } from '../lib/teamAreas.js';
import { requireAuth, avatarUrl } from '../middleware/auth.js';
import { enqueuePush } from '../services/push.js';

/**
 * Team chat: messages between the members of one team. Channels:
 * - "team": every member;
 * - "sales" and "dispatch": the members who have that work area (the owner and managers have both);
 * - "dm:<userId>:<userId>" (ids sorted): a private conversation between two members;
 * - "grp:<groupId>": a group a member made. Only the people in it read it, the owner and managers included.
 * Read ticks come from two times kept per member: TeamChatRead.readAt (how far they read a channel) and
 * TeamMember.chatSeenAt (the last time their open app asked for chat news, which is when a message reached them).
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
const MAX_GROUPS = 30;
/** A member counts as online while their app asked for chat news within this time (the menu badge asks every 15 s). */
export const ONLINE_MS = 45_000;
const TOUCH_EVERY = 10_000;
/** How long the writer can take a message back for everyone. After that it can only be hidden for oneself. */
export const DELETE_ALL_MS = 15 * 60_000;
/** Messages the member did not hide for themselves ("Delete for me"). */
const shown = (m) => ({ hides: { none: { userId: m.userId } } });
const grpId = (id) => `grp:${id}`;

const dmId = (a, b) => `dm:${[a, b].sort().join(':')}`;
const dmPeer = (channel, me) => {
  const [, a, b] = channel.split(':');
  return a === me ? b : a;
};

async function membership(req) {
  const m = await prisma.teamMember.findUnique({ where: { userId: req.user.id } });
  if (!m) throw notFound('Team chat is for teams. Create a team or accept an invitation first.');
  return touch(m);
}

/** Note that the member's app is open. Written at most every few seconds, so the polls stay cheap. */
async function touch(m) {
  if (!m.chatSeenAt || Date.now() - m.chatSeenAt.getTime() > TOUCH_EVERY) {
    m.chatSeenAt = new Date();
    await prisma.teamMember.updateMany({ where: { id: m.id }, data: { chatSeenAt: m.chatSeenAt } });
  }
  return m;
}

/** The groups the member is in, with the ids of their people who are still on the team. */
async function myGroups(m) {
  const [rows, team] = await Promise.all([
    prisma.teamChatGroup.findMany({ where: { teamId: m.teamId, members: { some: { userId: m.userId } } }, include: { members: { select: { userId: true } } }, orderBy: { createdAt: 'asc' } }),
    prisma.teamMember.findMany({ where: { teamId: m.teamId }, select: { userId: true } }),
  ]);
  const onTeam = new Set(team.map((x) => x.userId));
  return rows.map((g) => ({ id: g.id, name: g.name, createdById: g.createdById, memberIds: g.members.map((x) => x.userId).filter((id) => onTeam.has(id)) }));
}
const canManageGroup = (m, g) => g.createdById === m.userId || m.role === 'owner' || m.role === 'manager';

/** The group channels a membership may use. */
const groupsFor = (m) => GROUPS.filter((g) => !g.area || memberAreas(m).includes(g.area));

/** Check that `channel` is one the member may use; returns it. */
async function openChannel(m, channel) {
  if (GROUPS.some((g) => g.id === channel)) {
    if (!groupsFor(m).some((g) => g.id === channel)) throw forbidden('This channel is for another side of the team');
    return channel;
  }
  if (String(channel).startsWith('grp:')) {
    const g = await prisma.teamChatGroup.findFirst({ where: { id: String(channel).slice(4), teamId: m.teamId, members: { some: { userId: m.userId } } }, select: { id: true } });
    if (!g) throw notFound('You are not in that group');
    return grpId(g.id);
  }
  const parts = String(channel).split(':');
  if (parts.length !== 3 || parts[0] !== 'dm' || !parts.includes(m.userId) || parts[1] === parts[2]) throw badRequest('Unknown channel');
  const peer = dmPeer(channel, m.userId);
  if (channel !== dmId(m.userId, peer)) throw badRequest('Unknown channel');
  if (!(await prisma.teamMember.findFirst({ where: { teamId: m.teamId, userId: peer }, select: { id: true } }))) throw notFound('That person is not in your team');
  return channel;
}

/** Where clause for every message the member may read. */
const readable = (m, mine = []) => ({
  teamId: m.teamId, ...shown(m),
  OR: [{ channel: { in: [...groupsFor(m).map((g) => g.id), ...mine.map((g) => grpId(g.id))] } }, { channel: { startsWith: 'dm:' }, AND: [{ channel: { contains: m.userId } }] }],
});

/** The other people of a channel who are on the team now: the ones a message goes to. */
async function audience(m, channel) {
  const team = await prisma.teamMember.findMany({ where: { teamId: m.teamId, userId: { not: m.userId } }, include: { user: { select: { name: true } } } });
  if (channel === 'team') return team;
  if (channel === 'sales' || channel === 'dispatch') return team.filter((x) => memberAreas(x).includes(channel));
  if (channel.startsWith('dm:')) return team.filter((x) => x.userId === dmPeer(channel, m.userId));
  const ids = new Set((await prisma.teamChatGroupMember.findMany({ where: { groupId: channel.slice(4) }, select: { userId: true } })).map((x) => x.userId));
  return team.filter((x) => ids.has(x.userId));
}
const isOnline = (x) => !!x.chatSeenAt && Date.now() - x.chatSeenAt.getTime() < ONLINE_MS;

/** Unread messages per channel: the ones other people wrote after the member last read the channel. */
async function unreadByChannel(m, mine) {
  const [reads, latest] = await Promise.all([
    prisma.teamChatRead.findMany({ where: { userId: m.userId, teamId: m.teamId } }),
    prisma.teamMessage.groupBy({ by: ['channel'], where: { ...readable(m, mine), userId: { not: m.userId } }, _max: { createdAt: true } }),
  ]);
  const readAt = Object.fromEntries(reads.map((x) => [x.channel, x.readAt]));
  const out = {};
  for (const row of latest) {
    // A message sent to a former teammate's id is not this member's to read.
    if (row.channel.startsWith('dm:') && !row.channel.split(':').includes(m.userId)) continue;
    const since = readAt[row.channel];
    if (since && row._max.createdAt <= since) continue;
    out[row.channel] = await prisma.teamMessage.count({ where: { teamId: m.teamId, channel: row.channel, ...shown(m), userId: { not: m.userId }, ...(since ? { createdAt: { gt: since } } : {}) } });
  }
  return out;
}

/** Shape a page of messages, each reply with a short copy of the message it answers. */
async function shapeAll(m, rows) {
  const ids = [...new Set(rows.map((x) => x.replyToId).filter(Boolean))];
  const found = ids.length ? await prisma.teamMessage.findMany({ where: { id: { in: ids }, teamId: m.teamId }, include: { user: { select: { name: true } } } }) : [];
  const byId = Object.fromEntries(found.map((x) => [x.id, x]));
  return rows.map((x) => {
    const q = x.replyToId ? byId[x.replyToId] : null;
    return { ...shape(x), reply: x.replyToId ? (q && q.channel === x.channel ? { id: q.id, name: q.user?.name || 'Former member', body: q.body.slice(0, 140) } : { id: x.replyToId, gone: true }) : null };
  });
}
/** "Is typing" lasts this long after the last key press the page reported. */
export const TYPING_MS = 6_000;
const shape = (x) => ({ id: x.id, channel: x.channel, userId: x.userId, name: x.user?.name || 'Former member', avatarUrl: x.user ? avatarUrl(x.user) : null, body: x.body, createdAt: x.createdAt });
const withUser = { user: { select: { id: true, name: true, avatarPath: true, updatedAt: true } } };

/** The member's channels with unread counts and the last message of each, plus the people they can write to. */
r.get('/channels', ah(async (req, res) => {
  const m = await membership(req);
  const mine = await myGroups(m);
  const [members, unread, team] = await Promise.all([
    prisma.teamMember.findMany({ where: { teamId: m.teamId }, include: withUser, orderBy: { joinedAt: 'asc' } }),
    unreadByChannel(m, mine),
    prisma.team.findUnique({ where: { id: m.teamId }, select: { name: true } }),
  ]);
  const groups = groupsFor(m).map((g) => ({ id: g.id, kind: 'group', name: g.id === 'team' ? team.name : g.name, hint: g.id === 'team' ? 'Everyone in the team' : `Members with the ${g.tools} tools` }));
  const custom = mine.map((g) => ({
    id: grpId(g.id), kind: 'group', custom: true, groupId: g.id, name: g.name, memberIds: g.memberIds, canManage: canManageGroup(m, g),
    hint: `${g.memberIds.length} ${g.memberIds.length === 1 ? 'member' : 'members'} · only the people in this group read it`,
  }));
  const direct = members.filter((x) => x.userId !== m.userId).map((x) => ({
    id: dmId(m.userId, x.userId), kind: 'direct', name: x.user.name, userId: x.userId, role: x.role, avatarUrl: avatarUrl(x.user),
    online: isOnline(x), seenAt: x.chatSeenAt,
  }));
  const channels = [...groups, ...custom, ...direct];
  const last = await Promise.all(channels.map((c) => prisma.teamMessage.findFirst({ where: { teamId: m.teamId, channel: c.id, ...shown(m) }, orderBy: { createdAt: 'desc' }, include: withUser })));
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
  await touch(m);
  const mine = await myGroups(m);
  const unread = await unreadByChannel(m, mine);
  const count = Object.values(unread).reduce((n, x) => n + x, 0);
  // The newest unread message, so the browser can show who wrote and what.
  let latest = null;
  if (count) {
    const row = await prisma.teamMessage.findFirst({ where: { teamId: m.teamId, channel: { in: Object.keys(unread) }, ...shown(m), userId: { not: m.userId } }, orderBy: { createdAt: 'desc' }, include: withUser });
    if (row) {
      const g = row.channel.startsWith('grp:') ? mine.find((x) => grpId(x.id) === row.channel)?.name : GROUPS.find((x) => x.id === row.channel && x.id !== 'team')?.name;
      latest = { id: row.id, channel: row.channel, name: row.user?.name || 'Former member', group: g || null, body: row.body.slice(0, 140) };
    }
  }
  res.json({ count, latest });
}));

/** A page of a channel's messages, oldest first. `before` (a message id) loads the page before it. */
r.get('/messages', ah(async (req, res) => {
  const m = await membership(req);
  const q = parse(z.object({ channel: z.string().min(1).max(80), before: z.string().max(60).optional(), after: z.string().max(40).optional() }), req.query);
  const channel = await openChannel(m, q.channel);
  // `after` (a time) asks only for what is new: the few messages written since, and where the others have read to.
  if (q.after) {
    const since = new Date(q.after);
    if (Number.isNaN(since.getTime())) throw badRequest('Bad time');
    const [rows, receipts] = await Promise.all([
      prisma.teamMessage.findMany({ where: { teamId: m.teamId, channel, ...shown(m), createdAt: { gt: since } }, orderBy: { createdAt: 'asc' }, take: PAGE, include: withUser }),
      receiptsFor(m, channel),
    ]);
    return res.json({ channel, items: await shapeAll(m, rows), receipts });
  }
  let cut = null;
  if (q.before) {
    const b = await prisma.teamMessage.findFirst({ where: { id: q.before, teamId: m.teamId, channel }, select: { createdAt: true } });
    if (b) cut = b.createdAt;
  }
  const rows = await prisma.teamMessage.findMany({
    where: { teamId: m.teamId, channel, ...shown(m), ...(cut ? { createdAt: { lt: cut } } : {}) },
    orderBy: { createdAt: 'desc' }, take: PAGE + 1, include: withUser,
  });
  res.json({ channel, hasMore: rows.length > PAGE, items: await shapeAll(m, rows.slice(0, PAGE).reverse()), receipts: q.before ? undefined : await receiptsFor(m, channel) });
}));

/** For each other person in the channel: how far they have read it, and when their app was last open. */
async function receiptsFor(m, channel) {
  const people = await audience(m, channel);
  if (!people.length) return [];
  const reads = await prisma.teamChatRead.findMany({ where: { teamId: m.teamId, channel, userId: { in: people.map((x) => x.userId) } }, select: { userId: true, readAt: true } });
  const readAt = Object.fromEntries(reads.map((x) => [x.userId, x.readAt]));
  return people.map((x) => ({ userId: x.userId, name: x.user.name, readAt: readAt[x.userId] || null, seenAt: x.chatSeenAt, online: isOnline(x),
    typing: x.chatTypingIn === channel && !!x.chatTypingAt && Date.now() - x.chatTypingAt.getTime() < TYPING_MS,
  }));
}

r.post('/messages', ah(async (req, res) => {
  const m = await membership(req);
  const body = parse(z.object({ channel: z.string().min(1).max(80), body: z.string().trim().min(1, 'Write a message first').max(MAX_BODY, `Keep a message under ${MAX_BODY} characters`), replyTo: z.string().max(60).optional() }), req.body);
  const channel = await openChannel(m, body.channel);
  // A reply answers a message of the same conversation.
  if (body.replyTo && !(await prisma.teamMessage.findFirst({ where: { id: body.replyTo, teamId: m.teamId, channel }, select: { id: true } }))) throw badRequest('The message you are replying to is no longer there');
  const msg = await prisma.teamMessage.create({ data: { teamId: m.teamId, channel, userId: m.userId, body: body.body, replyToId: body.replyTo || null }, include: withUser });
  if (m.chatTypingIn) await prisma.teamMember.updateMany({ where: { id: m.id }, data: { chatTypingIn: null, chatTypingAt: null } });
  // Writing in a channel means you have read it.
  await markRead(m, channel, msg.createdAt);
  // A push for the people whose app is closed. The ones with the app open get the message from the page itself.
  const people = await audience(m, channel);
  const group = channel.startsWith('grp:') ? (await prisma.teamChatGroup.findUnique({ where: { id: channel.slice(4) }, select: { name: true } }))?.name : GROUPS.find((g) => g.id === channel && g.id !== 'team')?.name;
  for (const x of people) {
    if (isOnline(x)) continue;
    enqueuePush({ id: `chat-${msg.id}-${x.userId}`, userId: x.userId, type: 'team_chat', title: group ? `${msg.user.name} in ${group}` : msg.user.name, body: msg.body.slice(0, 140), link: `/app/chat?c=${encodeURIComponent(channel)}` });
  }
  res.status(201).json({ message: (await shapeAll(m, [msg]))[0] });
}));

async function markRead(m, channel, at = new Date()) {
  await prisma.teamChatRead.upsert({
    where: { userId_teamId_channel: { userId: m.userId, teamId: m.teamId, channel } },
    create: { userId: m.userId, teamId: m.teamId, channel, readAt: at },
    update: { readAt: at },
  });
}

/** The page says the member is writing in a channel. The others see "is typing" for a few seconds. */
r.post('/typing', ah(async (req, res) => {
  const m = await membership(req);
  const { channel } = parse(z.object({ channel: z.string().min(1).max(80) }), req.body);
  await prisma.teamMember.updateMany({ where: { id: m.id }, data: { chatTypingIn: await openChannel(m, channel), chatTypingAt: new Date() } });
  res.json({ ok: true });
}));

r.post('/read', ah(async (req, res) => {
  const m = await membership(req);
  const { channel } = parse(z.object({ channel: z.string().min(1).max(80) }), req.body);
  await markRead(m, await openChannel(m, channel));
  res.json({ ok: true });
}));

/**
 * Delete a message.
 * - for=me: hide it for the caller only. Any message of a conversation the caller is in.
 * - for=everyone (default): remove it for all. The writer can do this in the first 15 minutes; the owner and managers
 *   can remove any message of the team, Sales and Dispatch channels at any time.
 */
r.delete('/messages/:id', ah(async (req, res) => {
  const m = await membership(req);
  const q = parse(z.object({ for: z.enum(['me', 'everyone']).default('everyone') }), req.query);
  const msg = await prisma.teamMessage.findFirst({ where: { id: String(req.params.id), teamId: m.teamId } });
  if (!msg) throw notFound('Message not found');
  if (q.for === 'me') {
    await openChannel(m, msg.channel);
    await prisma.teamMessageHide.upsert({ where: { messageId_userId: { messageId: msg.id, userId: m.userId } }, create: { messageId: msg.id, userId: m.userId }, update: {} });
    return res.json({ ok: true, for: 'me' });
  }
  const lead = (m.role === 'owner' || m.role === 'manager') && GROUPS.some((g) => g.id === msg.channel);
  if (msg.userId !== m.userId && !lead) throw forbidden('You can only delete your own messages for everyone');
  if (msg.userId === m.userId) await openChannel(m, msg.channel);
  if (!lead && Date.now() - msg.createdAt.getTime() > DELETE_ALL_MS) throw badRequest('You can delete a message for everyone in the first 15 minutes. After that you can delete it for yourself.');
  await prisma.teamMessage.delete({ where: { id: msg.id } });
  res.json({ ok: true, for: 'everyone' });
}));

// ---------------------------------------------------------------------------
// Groups made by members
// ---------------------------------------------------------------------------
const groupBody = z.object({ name: z.string().trim().min(1, 'Give the group a name').max(60), memberIds: z.array(z.string().max(60)).max(200) });

/** The given ids that are on the member's team, without the member. */
async function teammates(m, ids) {
  const rows = await prisma.teamMember.findMany({ where: { teamId: m.teamId, userId: { in: ids.filter((id) => id !== m.userId) } }, select: { userId: true } });
  return rows.map((x) => x.userId);
}
async function groupOf(m, id) {
  const g = await prisma.teamChatGroup.findFirst({ where: { id: String(id), teamId: m.teamId, members: { some: { userId: m.userId } } }, include: { members: { select: { userId: true } } } });
  if (!g) throw notFound('You are not in that group');
  return g;
}

r.post('/groups', ah(async (req, res) => {
  const m = await membership(req);
  const body = parse(groupBody, req.body);
  const others = await teammates(m, body.memberIds);
  if (!others.length) throw badRequest('Pick at least one teammate for the group');
  if (await prisma.teamChatGroup.count({ where: { teamId: m.teamId } }) >= MAX_GROUPS) throw badRequest(`A team can have up to ${MAX_GROUPS} groups. Delete one you no longer use.`);
  const g = await prisma.teamChatGroup.create({ data: { teamId: m.teamId, name: body.name, createdById: m.userId, members: { create: [m.userId, ...others].map((userId) => ({ userId })) } } });
  res.status(201).json({ group: { id: g.id, channel: grpId(g.id), name: g.name } });
}));

/** Rename a group or change who is in it: the person who made it, the owner or a manager (when they are in it). */
r.patch('/groups/:id', ah(async (req, res) => {
  const m = await membership(req);
  const g = await groupOf(m, req.params.id);
  if (!canManageGroup(m, g)) throw forbidden('Only the person who made the group, the owner or a manager can change it');
  const body = parse(groupBody.partial(), req.body);
  if (body.name) await prisma.teamChatGroup.update({ where: { id: g.id }, data: { name: body.name } });
  if (body.memberIds) {
    const want = new Set([m.userId, ...(await teammates(m, body.memberIds))]);
    if (want.size < 2) throw badRequest('A group needs at least two people');
    const have = new Set(g.members.map((x) => x.userId));
    await prisma.$transaction([
      prisma.teamChatGroupMember.deleteMany({ where: { groupId: g.id, userId: { notIn: [...want] } } }),
      ...[...want].filter((id) => !have.has(id)).map((userId) => prisma.teamChatGroupMember.create({ data: { groupId: g.id, userId } })),
    ]);
  }
  res.json({ ok: true });
}));

const dropGroup = (m, id) => prisma.$transaction([
  prisma.teamMessage.deleteMany({ where: { teamId: m.teamId, channel: grpId(id) } }),
  prisma.teamChatRead.deleteMany({ where: { teamId: m.teamId, channel: grpId(id) } }),
  prisma.teamChatGroup.delete({ where: { id } }),
]);

/** Leave a group. The group and its messages go when the last person leaves. */
r.post('/groups/:id/leave', ah(async (req, res) => {
  const m = await membership(req);
  const g = await groupOf(m, req.params.id);
  if (g.members.length <= 1) await dropGroup(m, g.id);
  else await prisma.teamChatGroupMember.deleteMany({ where: { groupId: g.id, userId: m.userId } });
  res.json({ ok: true });
}));

r.delete('/groups/:id', ah(async (req, res) => {
  const m = await membership(req);
  const g = await groupOf(m, req.params.id);
  if (!canManageGroup(m, g)) throw forbidden('Only the person who made the group, the owner or a manager can delete it');
  await dropGroup(m, g.id);
  res.json({ ok: true });
}));

export default r;
