import { Router } from 'express';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { ah, badRequest, forbidden, notFound, conflict, paymentRequired } from '../lib/errors.js';
import { parse, z, reqStr, reqEmail, pageQuery, paginate, pageResult } from '../lib/validate.js';
import { randomToken, sha256 } from '../lib/crypto.js';
import { audit } from '../lib/audit.js';
import { logActivity, notify } from '../lib/activity.js';
import { canViewTeam, loadCarrier, visibleMemberIds } from '../lib/access.js';
import { AREAS, LEAD_AREA, MEMBER_ROLES, ROLE_AREAS, formatAreas, memberAreas, parseAreas } from '../lib/teamAreas.js';
import {
  PERM_KEYS, PERM_ROLES, DEFAULTS, rolePerms, formatRolePerms, memberPerms, memberOverrides, formatOverrides,
  CUSTOM_BASES, MAX_CUSTOM_ROLES, customRoles, formatCustomRoles, customRoleOf, customRolePerms, customRoleNameError,
} from '../lib/teamPerms.js';
import { assignHandoff, keepTeamWork, listHandoffs, queueHandoff } from '../services/teamHandoff.js';
import { requireAuth, requirePermission, invalidateUserSessions, avatarUrl } from '../middleware/auth.js';
import { invalidatePlans } from '../lib/plans.js';
import { sendSystemMail } from '../services/email/system.js';
import { inviteMessage } from '../services/email/platformTemplate.js';
import { getSetting } from '../lib/settings.js';
import { invalidateQueueCount } from '../services/sequenceEngine.js';
import { invalidateLoadTrack } from '../services/fleet/loadShare.js';

const r = Router();
// Membership/role changes alter what users can see and which plan applies (team plans): drop cached sessions and
// cached plans after any team write.
r.use((req, res, next) => { if (req.method !== 'GET') res.on('finish', () => { invalidateUserSessions(); invalidatePlans(); }); next(); });
const DAY = 86400000;

const memberInclude = { user: { select: { id: true, name: true, email: true, avatarPath: true, updatedAt: true, lastLoginAt: true, role: { select: { key: true, name: true } } } } };

async function myMembership(userId) {
  return prisma.teamMember.findUnique({ where: { userId }, include: { team: true } });
}

async function requireMembership(req) {
  const m = await myMembership(req.user.id);
  if (!m) throw notFound('You are not a member of a team');
  return m;
}

/**
 * When `userId` stops sharing a team with `otherIds`, clear carrier assignments between them and stop the sequences
 * and scheduled emails that cross between them:
 * the user's own enrollments on the others' carriers (they would keep emailing from the user's mailbox) and the
 * others' enrollments on the user's carriers (they no longer have access to them). Paused ones are stopped too.
 */
async function stopCrossMemberWork(userId, otherIds) {
  if (!otherIds.length) return { enrollments: 0, emails: 0 };
  // An assignment grants access to a carrier on its own (lib/access.js), so clear assignments in both directions.
  await prisma.carrier.updateMany({ where: { assignedToId: userId, ownerId: { in: otherIds } }, data: { assignedToId: null } });
  await prisma.carrier.updateMany({ where: { ownerId: userId, assignedToId: { in: otherIds } }, data: { assignedToId: null } });
  const crosses = [
    { userId, carrier: { ownerId: { in: otherIds } } },
    { userId: { in: otherIds }, carrier: { ownerId: userId } },
  ];
  const stopped = await prisma.sequenceEnrollment.updateMany({
    where: { status: { in: ['active', 'paused'] }, OR: crosses },
    data: { status: 'stopped', stopReason: 'left_team', nextStepAt: null },
  });
  const canceled = await prisma.email.updateMany({
    where: { status: 'scheduled', OR: crosses },
    data: { status: 'canceled', nextAttemptAt: null },
  });
  // Broker tracking links show the truck: revoke links one side made on a load hauled by the other side's carrier.
  const links = await prisma.loadShare.updateMany({
    where: {
      revokedAt: null,
      OR: [
        { ownerId: userId, load: { carrier: { ownerId: { in: otherIds } } } },
        { ownerId: { in: otherIds }, load: { carrier: { ownerId: userId } } },
      ],
    },
    data: { revokedAt: new Date() },
  });
  if (links.count) invalidateLoadTrack();
  for (const id of [userId, ...otherIds]) invalidateQueueCount(id);
  return { enrollments: stopped.count, emails: canceled.count };
}

const isLead = (m) => m.role === 'owner' || m.role === 'manager';
/** The side a sales or dispatch team lead runs, or null. */
const sideOf = (m) => LEAD_AREA[m.role] || null;
/** Who hands signed carriers to dispatchers: the owner, managers and members with "Assign signed carriers". */
const canAssign = (m) => memberPerms(m).assign;
/** Who opens the Overview tab: the owner, managers and members with "See team numbers". */
const canOverview = (m) => memberPerms(m).overview;
/** Roles only the owner gives or takes away: managers and the two team leads. */
const OWNER_GIVEN = ['manager', 'sales_lead', 'dispatch_lead'];
/**
 * Nobody hands out more than they have: only the owner gives a custom role that can invite and remove members, and
 * a member who is not a lead gives only roles whose permissions they hold themselves.
 */
function assertMayGive(m, custom) {
  if (!custom || m.role === 'owner') return;
  const gives = customRolePerms(custom);
  if (gives.manageMembers) throw forbidden('Only the owner can give a role that invites and removes members');
  if (isLead(m)) return;
  const mine = memberPerms(m);
  if (PERM_KEYS.some((k) => gives[k] && !mine[k])) throw forbidden('That role can do more than you can. Ask the owner or a manager to give it.');
}

/** A request body's permission map: known permissions only, each optional. */
const permMap = (value) => z.object(Object.fromEntries(PERM_KEYS.map((k) => [k, value.optional()]))).strict();
const canManage = (m) => isLead(m) || memberPerms(m).manageMembers;

function maskEmail(email) {
  const [local, domain] = String(email).split('@');
  return `${local.slice(0, 1)}${'*'.repeat(Math.max(2, local.length - 1))}@${domain}`;
}

/** Active seat-limited subscription for a team, if any. */
async function teamSeatLimit(teamId) {
  const sub = await prisma.subscription.findFirst({ where: { teamId, status: { in: ['active', 'trialing'] } }, include: { plan: true }, orderBy: { createdAt: 'desc' } });
  return sub?.plan?.perSeat ? sub.seats : null;
}

async function assertSeat(teamId, { includePending = false } = {}) {
  const seats = await teamSeatLimit(teamId);
  if (seats == null) return;
  const members = await prisma.teamMember.count({ where: { teamId } });
  const pending = includePending ? await prisma.invitation.count({ where: { teamId, status: 'pending', expiresAt: { gt: new Date() } } }) : 0;
  if (members + pending >= seats) {
    throw paymentRequired(`Your team subscription has ${seats} seat${seats === 1 ? '' : 's'}. To invite more people, revoke an open invitation or remove a member first, or contact support to add seats.`, { seats, members, pending });
  }
}

/** `team` is the member's team row: the role settings live on it. */
function serializeMember(m, team = m.team) {
  const perms = memberPerms({ ...m, team });
  return {
    id: m.id, userId: m.userId, role: m.role, canViewTeamData: perms.viewAll, canManageMembers: perms.manageMembers, joinedAt: m.joinedAt,
    areas: memberAreas(m), perms, permOverrides: memberOverrides(m),
    customRole: customRoleOf({ ...m, team })?.id ?? null, roleName: customRoleOf({ ...m, team })?.name ?? null,
    name: m.user.name, email: m.user.email, lastLoginAt: m.user.lastLoginAt, platformRole: m.user.role?.name,
    avatarUrl: avatarUrl(m.user),
  };
}

// ---------------------------------------------------------------------------
// Public invitation preview (no session needed)
// ---------------------------------------------------------------------------
r.get('/invitations/:token', ah(async (req, res) => {
  const inv = await prisma.invitation.findUnique({
    where: { tokenHash: sha256(String(req.params.token)) },
    include: { team: { select: { name: true, customRoles: true } }, invitedBy: { select: { name: true } } },
  });
  if (!inv) throw notFound('Invitation not found');
  const expired = inv.expiresAt < new Date();
  res.json({
    team: inv.team.name, invitedBy: inv.invitedBy.name, email: maskEmail(inv.email), role: inv.role, roleName: customRoleOf(inv)?.name ?? null,
    status: expired && inv.status === 'pending' ? 'expired' : inv.status, expiresAt: inv.expiresAt,
    emailMatches: req.user ? req.user.email === inv.email : null,
  });
}));

r.use(requireAuth);

// ---------------------------------------------------------------------------
// Team
// ---------------------------------------------------------------------------
r.get('/mine', ah(async (req, res) => {
  const m = await myMembership(req.user.id);
  if (!m) {
    const invites = await prisma.invitation.findMany({
      where: { email: req.user.email, status: 'pending', expiresAt: { gt: new Date() } },
      include: { team: { select: { name: true, customRoles: true } }, invitedBy: { select: { name: true } } },
    });
    return res.json({ team: null, canCreate: req.permissions.has('team.create'), invitationsForMe: invites.map((i) => ({ id: i.id, team: i.team.name, invitedBy: i.invitedBy.name, role: i.role, roleName: customRoleOf(i)?.name ?? null, expiresAt: i.expiresAt })) });
  }
  const [members, invitations, seats] = await Promise.all([
    prisma.teamMember.findMany({ where: { teamId: m.teamId }, include: memberInclude, orderBy: { joinedAt: 'asc' } }),
    canManage(m) ? prisma.invitation.findMany({ where: { teamId: m.teamId, status: 'pending' }, orderBy: { createdAt: 'desc' }, include: { invitedBy: { select: { name: true } } } }) : [],
    teamSeatLimit(m.teamId),
  ]);
  res.json({
    team: {
      id: m.team.id, name: m.team.name, ownerId: m.team.ownerId, leaderboardEnabled: m.team.leaderboardEnabled, managersSeeAll: m.team.managersSeeAll,
      membersSeeAll: m.team.membersSeeAll, handoffMode: m.team.handoffMode, keepWorkOnLeave: m.team.keepWorkOnLeave, createdAt: m.team.createdAt,
      rolePerms: rolePerms(m.team), rolePermDefaults: DEFAULTS,
      customRoles: customRoles(m.team).map((r) => ({ id: r.id, name: r.name, base: r.base, areas: r.areas, perms: customRolePerms(r), members: members.filter((x) => x.customRole === r.id).length })),
      maxCustomRoles: MAX_CUSTOM_ROLES,
    },
    me: {
      role: m.role, roleName: customRoleOf(m)?.name ?? null, canViewTeamData: memberPerms(m).viewAll, canManageMembers: memberPerms(m).manageMembers, canManage: canManage(m), canViewTeam: canViewTeam({ teamMembership: m }),
      isLead: isLead(m), leadArea: sideOf(m), canAssign: canAssign(m), canOverview: canOverview(m), areas: memberAreas(m), perms: memberPerms(m),
      toAssign: canAssign(m) ? await prisma.carrier.count({ where: { handoffStatus: 'pending', ownerId: { in: members.map((x) => x.userId) } } }) : 0,
    },
    seats,
    members: members.map((x) => serializeMember(x, m.team)),
    invitations: invitations.map((i) => ({ id: i.id, email: i.email, role: i.role, roleName: customRoleOf({ customRole: i.customRole, team: m.team })?.name ?? null, areas: i.areas != null ? parseAreas(i.areas) : (ROLE_AREAS[i.role] || [...AREAS]), status: i.expiresAt < new Date() ? 'expired' : i.status, expiresAt: i.expiresAt, invitedBy: i.invitedBy.name, createdAt: i.createdAt })),
  });
}));

r.post('/', requirePermission('team.create'), ah(async (req, res) => {
  const { name } = parse(z.object({ name: reqStr(80) }), req.body);
  if (await myMembership(req.user.id)) throw conflict('You are already in a team. Leave it before creating a new one.');
  const team = await prisma.team.create({
    data: { name, ownerId: req.user.id, members: { create: { userId: req.user.id, role: 'owner', canViewTeamData: true, canManageMembers: true } } },
  });
  // Existing activities become visible on the team feed.
  await prisma.activity.updateMany({ where: { userId: req.user.id, teamId: null }, data: { teamId: team.id } });
  await audit(req, 'team.created', { entityType: 'team', entityId: team.id });
  res.status(201).json({ team });
}));

r.patch('/mine', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (!isLead(m)) throw forbidden('Only the team owner or a manager can change team settings');
  const body = parse(z.object({
    name: reqStr(80).optional(), leaderboardEnabled: z.boolean().optional(), managersSeeAll: z.boolean().optional(),
    membersSeeAll: z.boolean().optional(), handoffMode: z.enum(['manager', 'round_robin']).optional(), keepWorkOnLeave: z.boolean().optional(),
    rolePerms: z.object(Object.fromEntries(PERM_ROLES.map((r) => [r, permMap(z.boolean()).optional()]))).strict().optional(),
  }), req.body);
  if (body.rolePerms !== undefined) {
    if (m.role !== 'owner') throw forbidden('Only the owner can change what each role may do');
    // Roles left out keep their current settings.
    body.rolePerms = formatRolePerms({ ...rolePerms(m.team), ...Object.fromEntries(Object.entries(body.rolePerms).map(([r, p]) => [r, { ...rolePerms(m.team)[r], ...p }])) });
  }
  if ((body.managersSeeAll !== undefined || body.membersSeeAll !== undefined || body.keepWorkOnLeave !== undefined) && m.role !== 'owner') {
    throw forbidden('Only the owner can change who sees what and what happens to work when someone leaves');
  }
  const team = await prisma.team.update({ where: { id: m.teamId }, data: body });
  await audit(req, 'team.updated', { entityType: 'team', entityId: team.id, details: body });
  res.json({ team });
}));

r.delete('/mine', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (m.role !== 'owner') throw forbidden('Only the owner can delete the team');
  const { confirm } = parse(z.object({ confirm: z.string() }), req.body);
  if (confirm !== m.team.name) throw badRequest('Type the team name to confirm deletion');
  const live = await prisma.subscription.count({ where: { teamId: m.teamId, status: { in: ['active', 'trialing', 'past_due'] } } });
  if (live) throw conflict('Cancel the team subscription in Billing before deleting the team');
  const memberIds = (await prisma.teamMember.findMany({ where: { teamId: m.teamId }, select: { userId: true } })).map((x) => x.userId);
  await prisma.team.delete({ where: { id: m.teamId } });
  // Members no longer see each other's carriers: clear assignments and stop sequences and scheduled emails that
  // cross between them.
  for (const uid of memberIds) await stopCrossMemberWork(uid, memberIds.filter((x) => x !== uid));
  await audit(req, 'team.deleted', { entityType: 'team', entityId: m.teamId });
  res.json({ ok: true });
}));

r.post('/transfer', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (m.role !== 'owner') throw forbidden('Only the owner can transfer ownership');
  const { userId } = parse(z.object({ userId: reqStr(60) }), req.body);
  if (userId === req.user.id) throw badRequest('You already own this team');
  const target = await prisma.teamMember.findFirst({ where: { teamId: m.teamId, userId } });
  if (!target) throw notFound('Member not found');
  await prisma.$transaction([
    prisma.teamMember.update({ where: { id: target.id }, data: { role: 'owner', canViewTeamData: true, canManageMembers: true } }),
    prisma.teamMember.update({ where: { id: m.id }, data: { role: 'manager' } }),
    prisma.team.update({ where: { id: m.teamId }, data: { ownerId: userId } }),
  ]);
  await notify(userId, { type: 'team', title: `You are now the owner of ${m.team.name}`, link: '/app/team' });
  await audit(req, 'team.ownership_transferred', { entityType: 'team', entityId: m.teamId, details: { to: userId } });
  res.json({ ok: true });
}));

// ---------------------------------------------------------------------------
// Invitations
// ---------------------------------------------------------------------------
r.post('/invitations', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (!canManage(m)) throw forbidden('You do not have permission to invite members');
  const body = parse(z.object({ email: reqEmail, role: z.enum(MEMBER_ROLES).default('dispatcher'), areas: z.array(z.enum(AREAS)).max(AREAS.length).optional(), customRole: z.string().max(40).optional() }), req.body);
  // One of the owner's own roles: the invitation carries it, with the built-in role it works like.
  const custom = body.customRole ? customRoles(m.team).find((x) => x.id === body.customRole) : null;
  if (body.customRole && !custom) throw badRequest('That role no longer exists. Choose another role.');
  if (custom) body.role = custom.base;
  assertMayGive(m, custom);
  // Work areas for the new member: the role's own unless the inviter picked others (a manager uses everything).
  const inviteAreas = body.areas !== undefined && body.role !== 'manager' && isLead(m) ? formatAreas(body.areas) : custom ? formatAreas(custom.areas) : null;
  if (OWNER_GIVEN.includes(body.role) && m.role !== 'owner') throw forbidden('Only the owner can invite managers and team leads');
  const existingUser = await prisma.user.findUnique({ where: { email: body.email }, include: { teamMembership: true } });
  if (existingUser?.teamMembership?.teamId === m.teamId) throw conflict('That person is already a member of this team');
  const pending = await prisma.invitation.findFirst({ where: { teamId: m.teamId, email: body.email, status: 'pending', expiresAt: { gt: new Date() } } });
  if (pending) throw conflict('An invitation for this email is already pending. Revoke it to send a new one.');
  await assertSeat(m.teamId, { includePending: true });

  const token = randomToken(32);
  const inv = await prisma.invitation.create({
    data: { teamId: m.teamId, email: body.email, role: body.role, areas: inviteAreas, customRole: custom?.id ?? null, tokenHash: sha256(token), invitedById: req.user.id, expiresAt: new Date(Date.now() + 7 * DAY) },
  });
  const link = `${config.appUrl}/invite/${token}`;
  const appName = await getSetting('app.name');
  const mail = await sendSystemMail({ to: body.email, ...inviteMessage({ appName, inviter: req.user.name, team: m.team.name, role: custom ? custom.name : body.role, link }) });
  await audit(req, 'team.invitation_sent', { entityType: 'invitation', entityId: inv.id, details: { email: body.email, role: body.role, emailSent: mail.sent } });
  res.status(201).json({
    invitation: { id: inv.id, email: inv.email, role: inv.role, roleName: custom?.name ?? null, expiresAt: inv.expiresAt },
    emailSent: mail.sent,
    emailError: mail.sent ? undefined : mail.reason,
    // The inviter can share this link manually when platform email is not configured.
    inviteLink: link,
    ...(config.exposeDevTokens ? { devToken: token } : {}),
  });
}));

r.delete('/invitations/:id', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (!canManage(m)) throw forbidden();
  const inv = await prisma.invitation.findFirst({ where: { id: String(req.params.id), teamId: m.teamId } });
  if (!inv) throw notFound('Invitation not found');
  await prisma.invitation.update({ where: { id: inv.id }, data: { status: 'revoked' } });
  await audit(req, 'team.invitation_revoked', { entityType: 'invitation', entityId: inv.id });
  res.json({ ok: true });
}));

async function acceptInvitation(req, inv) {
  if (inv.status !== 'pending' || inv.expiresAt < new Date()) throw badRequest('This invitation is no longer valid');
  if (inv.email !== req.user.email) throw forbidden(`This invitation was sent to ${maskEmail(inv.email)}. Sign in with that email to accept it.`);
  if (await myMembership(req.user.id)) throw conflict('You are already in a team. Leave it before joining another.');
  await assertSeat(inv.teamId);
  // A custom role deleted since the invitation was sent: the member starts with the built-in role it worked like.
  const invTeam = await prisma.team.findUnique({ where: { id: inv.teamId }, select: { customRoles: true } });
  const invCustom = customRoleOf({ customRole: inv.customRole, team: invTeam });
  await prisma.$transaction([
    prisma.teamMember.create({ data: { teamId: inv.teamId, userId: req.user.id, role: inv.role, customRole: invCustom?.id ?? null, canViewTeamData: inv.role === 'manager', areas: inv.role !== 'manager' && inv.areas != null ? formatAreas(parseAreas(inv.areas)) : ROLE_AREAS[inv.role] ? formatAreas(ROLE_AREAS[inv.role]) : null } }),
    prisma.invitation.update({ where: { id: inv.id }, data: { status: 'accepted', acceptedAt: new Date() } }),
    prisma.activity.updateMany({ where: { userId: req.user.id, teamId: null }, data: { teamId: inv.teamId } }),
  ]);
  const team = await prisma.team.findUnique({ where: { id: inv.teamId } });
  await notify(inv.invitedById, { type: 'team', title: `${req.user.name} joined ${team.name}`, link: '/app/team' });
  await logActivity({ ...req.user, teamMembership: { teamId: inv.teamId } }, { type: 'team', summary: `${req.user.name} joined the team` });
  await audit(req, 'team.invitation_accepted', { entityType: 'team', entityId: inv.teamId });
  return team;
}

r.post('/invitations/:token/accept', ah(async (req, res) => {
  const inv = await prisma.invitation.findUnique({ where: { tokenHash: sha256(String(req.params.token)) } });
  if (!inv) throw notFound('Invitation not found');
  const team = await acceptInvitation(req, inv);
  res.json({ ok: true, team: { id: team.id, name: team.name } });
}));

// Accept from the in-app list of invitations addressed to the user's email.
r.post('/invitations/:id/accept-by-id', ah(async (req, res) => {
  const inv = await prisma.invitation.findUnique({ where: { id: String(req.params.id) } });
  if (!inv) throw notFound('Invitation not found');
  const team = await acceptInvitation(req, inv);
  res.json({ ok: true, team: { id: team.id, name: team.name } });
}));

// ---------------------------------------------------------------------------
// Custom roles: the owner's own role names
// ---------------------------------------------------------------------------
const roleName = z.string().trim().min(2, 'Give the role a name of at least 2 characters').max(30, 'Keep the role name under 30 characters');
const newId = () => `cr_${randomToken(6)}`;

async function ownerTeam(req) {
  const m = await requireMembership(req);
  if (m.role !== 'owner') throw forbidden('Only the owner can make, change and delete roles');
  return m;
}
const shapeRole = (r, members = 0) => ({ id: r.id, name: r.name, base: r.base, areas: r.areas, perms: customRolePerms(r), members });
/** Keep only the permissions that differ from the base role's defaults. */
const diffPerms = (base, perms) => Object.fromEntries(Object.entries(perms).filter(([k, v]) => typeof v === 'boolean' && v !== DEFAULTS[base][k]));

r.post('/roles', ah(async (req, res) => {
  const m = await ownerTeam(req);
  const body = parse(z.object({
    name: roleName, base: z.enum(CUSTOM_BASES),
    areas: z.array(z.enum(AREAS)).max(AREAS.length).optional(), perms: permMap(z.boolean()).optional(),
    // Start with the permissions of another custom role.
    copyOf: z.string().max(40).optional(),
  }), req.body);
  const list = customRoles(m.team);
  if (list.length >= MAX_CUSTOM_ROLES) throw badRequest(`A team can have ${MAX_CUSTOM_ROLES} roles of its own. Delete one you no longer use first.`);
  const bad = customRoleNameError(body.name, list);
  if (bad) throw conflict(bad);
  const source = body.copyOf ? list.find((x) => x.id === body.copyOf) : null;
  if (body.copyOf && !source) throw badRequest('The role to copy no longer exists.');
  // The built-in role's current settings in this team are the starting point, unless another custom role is copied.
  const start = source && source.base === body.base ? customRolePerms(source) : rolePerms(m.team)[body.base];
  const role = {
    id: newId(), name: body.name, base: body.base,
    areas: formatAreas(body.areas ?? source?.areas ?? ROLE_AREAS[body.base]).split(',').filter(Boolean),
    perms: diffPerms(body.base, { ...start, ...(body.perms || {}) }),
  };
  await prisma.team.update({ where: { id: m.teamId }, data: { customRoles: formatCustomRoles([...list, role]) } });
  await audit(req, 'team.role_created', { entityType: 'team', entityId: m.teamId, details: { id: role.id, name: role.name, base: role.base } });
  res.status(201).json({ role: shapeRole(role) });
}));

r.patch('/roles/:id', ah(async (req, res) => {
  const m = await ownerTeam(req);
  const body = parse(z.object({
    name: roleName.optional(), areas: z.array(z.enum(AREAS)).max(AREAS.length).optional(), perms: permMap(z.boolean()).optional(),
  }).strict(), req.body);
  const list = customRoles(m.team);
  const role = list.find((x) => x.id === String(req.params.id));
  if (!role) throw notFound('Role not found');
  if (body.name !== undefined) {
    const bad = customRoleNameError(body.name, list, role.id);
    if (bad) throw conflict(bad);
    role.name = body.name;
  }
  // New starting tools apply to people given the role from now on; members keep the tools they have.
  if (body.areas !== undefined) role.areas = formatAreas(body.areas).split(',').filter(Boolean);
  if (body.perms !== undefined) role.perms = diffPerms(role.base, { ...customRolePerms(role), ...body.perms });
  await prisma.team.update({ where: { id: m.teamId }, data: { customRoles: formatCustomRoles(list) } });
  await audit(req, 'team.role_updated', { entityType: 'team', entityId: m.teamId, details: { id: role.id, ...body } });
  res.json({ role: shapeRole(role, await prisma.teamMember.count({ where: { teamId: m.teamId, customRole: role.id } })) });
}));

/**
 * Delete a custom role. Its members are never left without a role: they move to `moveTo` (another custom role that
 * works like the same built-in role) or, without it, to the built-in role the deleted one worked like. They keep
 * their tools. Open invitations follow the same rule.
 */
r.delete('/roles/:id', ah(async (req, res) => {
  const m = await ownerTeam(req);
  const { moveTo } = parse(z.object({ moveTo: z.string().max(40).optional() }), req.query);
  const list = customRoles(m.team);
  const role = list.find((x) => x.id === String(req.params.id));
  if (!role) throw notFound('Role not found');
  const target = moveTo ? list.find((x) => x.id === moveTo && x.id !== role.id) : null;
  if (moveTo && !target) throw badRequest('The role to move its members to no longer exists.');
  if (target && target.base !== role.base) throw badRequest('Choose a role that works like the same built-in role, or move the members by hand first.');
  const [moved] = await prisma.$transaction([
    prisma.teamMember.updateMany({ where: { teamId: m.teamId, customRole: role.id }, data: { customRole: target?.id ?? null } }),
    prisma.invitation.updateMany({ where: { teamId: m.teamId, customRole: role.id }, data: { customRole: target?.id ?? null } }),
    prisma.team.update({ where: { id: m.teamId }, data: { customRoles: formatCustomRoles(list.filter((x) => x.id !== role.id)) } }),
  ]);
  await audit(req, 'team.role_deleted', { entityType: 'team', entityId: m.teamId, details: { id: role.id, name: role.name, members: moved.count, movedTo: target?.id ?? role.base } });
  res.json({ ok: true, moved: moved.count, movedTo: target ? target.name : null, base: role.base });
}));

// ---------------------------------------------------------------------------
// Members
// ---------------------------------------------------------------------------
r.patch('/members/:userId', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (!canManage(m)) throw forbidden();
  const body = parse(z.object({
    role: z.enum(MEMBER_ROLES).optional(), canViewTeamData: z.boolean().optional(), canManageMembers: z.boolean().optional(),
    areas: z.array(z.enum(AREAS)).max(AREAS.length).optional(),
    // Changes to the role's permissions for this member: true, false, or null to follow the role again.
    perms: permMap(z.boolean().nullable()).optional(),
    // One of the owner's own roles (its id), or null to go back to the built-in role it works like.
    customRole: z.string().max(40).nullable().optional(),
  }), req.body);
  const target = await prisma.teamMember.findFirst({ where: { teamId: m.teamId, userId: String(req.params.userId) } });
  if (!target) throw notFound('Member not found');
  if (target.role === 'owner') throw forbidden('The owner\'s role cannot be changed. Transfer ownership instead.');
  if (target.userId === req.user.id && m.role !== 'owner') throw forbidden('You cannot change your own permissions');
  const custom = body.customRole ? customRoles(m.team).find((x) => x.id === body.customRole) : null;
  if (body.customRole && !custom) throw badRequest('That role no longer exists. Choose another role.');
  // A custom role brings the built-in role it works like; a built-in role chosen on its own drops the custom one.
  if (custom) body.role = custom.base;
  assertMayGive(m, custom);
  const nextCustom = custom ? custom.id : body.customRole === null || body.role !== undefined ? null : target.customRole;
  // Managers move people between sales and dispatch and set their work areas; making or unmaking a manager or a
  // team lead, and member-management rights, stay with the owner.
  const managerChange = body.role !== undefined && (OWNER_GIVEN.includes(body.role) || OWNER_GIVEN.includes(target.role)) && body.role !== target.role;
  if ((managerChange || body.canManageMembers !== undefined || (body.perms && 'manageMembers' in body.perms)) && m.role !== 'owner') throw forbidden('Only the owner can make or remove managers and team leads and change member-management rights');
  if ((body.role !== undefined || body.customRole !== undefined || body.areas !== undefined || body.perms !== undefined) && !isLead(m)) throw forbidden('Only the team owner or a manager can change roles, work areas and permissions');
  if (body.perms !== undefined) {
    if (target.role === 'manager') throw badRequest('A manager has every permission. Change their role to limit them.');
    if (OWNER_GIVEN.includes(target.role) && m.role !== 'owner') throw forbidden('Only the owner can change a team lead\'s permissions');
  }
  const data = { ...body };
  delete data.areas;
  delete data.perms;
  delete data.customRole;
  const roleChanged = (body.role !== undefined && body.role !== target.role) || nextCustom !== (target.customRole ?? null);
  if (roleChanged) data.customRole = nextCustom;
  // A new role starts from that role's permissions; the two older switches write through to the same permissions.
  const own = roleChanged ? {} : memberOverrides(target);
  if (body.canViewTeamData !== undefined) delete own.viewAll;
  if (body.canManageMembers !== undefined) delete own.manageMembers;
  for (const [k, v] of Object.entries(body.perms || {})) {
    if (v === null) delete own[k]; else own[k] = v;
    if (k === 'viewAll') data.canViewTeamData = v === true;
    if (k === 'manageMembers') data.canManageMembers = v === true;
  }
  if (roleChanged || body.perms !== undefined || body.canViewTeamData !== undefined || body.canManageMembers !== undefined) data.perms = formatOverrides(own);
  if (body.areas !== undefined) data.areas = formatAreas(body.areas);
  else if (custom && roleChanged) data.areas = formatAreas(custom.areas);
  else if (body.role !== undefined && body.role !== target.role) data.areas = ROLE_AREAS[body.role] ? formatAreas(ROLE_AREAS[body.role]) : null;
  if (body.role === 'manager') data.canViewTeamData = true;
  const updated = await prisma.teamMember.update({ where: { id: target.id }, data, include: memberInclude });
  await audit(req, 'team.member_updated', { entityType: 'teamMember', entityId: target.id, details: body });
  res.json({ member: serializeMember(updated, m.team) });
}));

r.delete('/members/:userId', ah(async (req, res) => {
  const m = await requireMembership(req);
  const targetId = req.params.userId === 'me' ? req.user.id : String(req.params.userId);
  const target = await prisma.teamMember.findFirst({ where: { teamId: m.teamId, userId: targetId } });
  if (!target) throw notFound('Member not found');
  if (target.role === 'owner') throw forbidden(targetId === req.user.id ? 'Transfer ownership or delete the team before leaving.' : 'The owner cannot be removed');
  if (targetId !== req.user.id) {
    if (!canManage(m)) throw forbidden();
    if (OWNER_GIVEN.includes(target.role) && m.role !== 'owner') throw forbidden('Only the owner can remove a manager or a team lead');
  }
  // Work added while in the team stays with it: handed to the member the lead picks, or to the owner.
  let kept = { carriers: 0, skipped: 0 };
  let receiver = null;
  if (m.team.keepWorkOnLeave) {
    const { transferTo } = parse(z.object({ transferTo: z.string().max(60).optional() }), req.query);
    receiver = transferTo && targetId !== req.user.id ? transferTo : m.team.ownerId;
    if (receiver === targetId) throw badRequest('Choose another member to receive their work');
    if (!(await prisma.teamMember.findFirst({ where: { teamId: m.teamId, userId: receiver } }))) throw badRequest('The member to receive their work is not in this team');
    kept = await keepTeamWork(targetId, target.joinedAt, receiver);
  }
  await prisma.teamMember.delete({ where: { id: target.id } });
  // Unassign carriers between the departing user and the team (both directions), and stop the sequences and
  // scheduled emails that cross between them.
  const memberIds = (await prisma.teamMember.findMany({ where: { teamId: m.teamId }, select: { userId: true } })).map((x) => x.userId);
  const stopped = await stopCrossMemberWork(targetId, memberIds);
  if (targetId !== req.user.id) await notify(targetId, { type: 'team', title: `You were removed from ${m.team.name}` });
  if (kept.carriers && receiver !== req.user.id) {
    const who = await prisma.user.findUnique({ where: { id: targetId }, select: { name: true } });
    await notify(receiver, { type: 'team', title: `${kept.carriers} carrier${kept.carriers === 1 ? '' : 's'} from ${who?.name || 'a former member'} are yours now`, body: 'They left the team; their team work stays with the team.', link: '/app/carriers' });
  }
  await audit(req, targetId === req.user.id ? 'team.left' : 'team.member_removed', { entityType: 'team', entityId: m.teamId, details: { userId: targetId, sequencesStopped: stopped.enrollments, emailsCanceled: stopped.emails, carriersKept: kept.carriers, carriersNotMoved: kept.skipped, receiver } });
  res.json({ ok: true, kept, receiver });
}));

// ---------------------------------------------------------------------------
// Sales → dispatch handoffs
// ---------------------------------------------------------------------------
/** Team leads: carriers waiting for a dispatcher, the recently handed ones, and who can dispatch. */
r.get('/handoffs', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (!canAssign(m)) throw forbidden('Only the team owner, a manager or a member with "Assign signed carriers" sees the To assign list');
  res.json({ ...(await listHandoffs(m.teamId)), handoffMode: m.team.handoffMode });
}));

/** Any member who may edit the carrier: send it to dispatch (To assign, or the next dispatcher in turn). */
r.post('/handoffs/:carrierId', ah(async (req, res) => {
  const m = await requireMembership(req);
  const carrier = await loadCarrier(req.user, req.params.carrierId, { write: true });
  if (carrier.handoffStatus === 'pending') throw conflict('This carrier is already waiting for a dispatcher');
  const out = await queueHandoff(req.user, carrier, { membership: m });
  await audit(req, 'team.handoff', { entityType: 'carrier', entityId: carrier.id, details: out });
  res.json(out);
}));

/** Team leads: give a carrier to a member who dispatches. */
r.post('/handoffs/:carrierId/assign', ah(async (req, res) => {
  const { userId } = parse(z.object({ userId: reqStr(60) }), req.body);
  const carrier = await assignHandoff(req.user, String(req.params.carrierId), userId);
  await audit(req, 'team.handoff_assigned', { entityType: 'carrier', entityId: carrier.id, details: { to: userId } });
  res.json({ carrier });
}));

/**
 * Team leads: how each member is doing over `range` (week or month): sales numbers (dials, carriers added, in touch,
 * carriers signed) and dispatch numbers (signed carriers they handle, loads booked, revenue of delivered loads).
 */
r.get('/overview', ah(async (req, res) => {
  const m = await requireMembership(req);
  const side = sideOf(m);
  if (!canOverview(m)) throw forbidden('Only the team owner, a manager or a member with "See team numbers" sees the team overview');
  const q = parse(z.object({ range: z.enum(['week', 'month']).default('week') }), req.query);
  const since = new Date(Date.now() - (q.range === 'week' ? 7 : 30) * DAY);
  // A sales or dispatch team lead gets the numbers of their own side only.
  // Any other member with the permission gets the members whose records they can read.
  const only = isLead(m) ? null : await visibleMemberIds({ id: req.user.id, teamMembership: m });
  const members = await prisma.teamMember.findMany({ where: { teamId: m.teamId, ...(only ? { userId: { in: only } } : {}) }, include: memberInclude, orderBy: { joinedAt: 'asc' } });
  const ids = members.map((x) => x.userId);
  const g = (rows, key) => Object.fromEntries(rows.map((x) => [x[key], x._count?._all ?? x._sum?.rateCents ?? 0]));
  const handedWhere = { handoffStatus: 'assigned', handoffAt: { gte: since } };
  const [metrics, signed, handling, loads, revenue, toAssign, handed, received, transferred] = await Promise.all([
    memberMetrics(ids, since),
    prisma.carrier.groupBy({ by: ['soldById'], where: { soldById: { in: ids }, customer: { signedAt: { gte: since } } }, _count: { _all: true } }),
    prisma.carrier.groupBy({ by: ['assignedToId'], where: { assignedToId: { in: ids }, customer: { status: 'active' } }, _count: { _all: true } }),
    prisma.load.groupBy({ by: ['ownerId'], where: { ownerId: { in: ids }, createdAt: { gte: since }, status: { not: 'canceled' } }, _count: { _all: true } }),
    prisma.load.groupBy({ by: ['ownerId'], where: { ownerId: { in: ids }, createdAt: { gte: since }, status: { in: ['delivered', 'invoiced', 'paid'] } }, _sum: { rateCents: true } }),
    prisma.carrier.count({ where: { handoffStatus: 'pending', ownerId: { in: ids } } }),
    // Transfers: signed carriers handed from sales to a dispatcher in the period, by who signed and who received.
    prisma.carrier.groupBy({ by: ['soldById'], where: { ...handedWhere, soldById: { in: ids } }, _count: { _all: true } }),
    prisma.carrier.groupBy({ by: ['assignedToId'], where: { ...handedWhere, assignedToId: { in: ids } }, _count: { _all: true } }),
    prisma.carrier.count({ where: { ...handedWhere, OR: [{ soldById: { in: ids } }, { assignedToId: { in: ids } }] } }),
  ]);
  const maps = { handed: g(handed, 'soldById'), received: g(received, 'assignedToId'), signed: g(signed, 'soldById'), handling: g(handling, 'assignedToId'), loads: g(loads, 'ownerId'), revenue: g(revenue, 'ownerId') };
  const rows = members.map((x) => ({
    ...serializeMember(x, m.team),
    sales: { dials: metrics[x.userId].dials, added: metrics[x.userId].downloaded, inTouch: metrics[x.userId].inTouch, followUps: metrics[x.userId].followUps, signed: maps.signed[x.userId] || 0, handed: maps.handed[x.userId] || 0 },
    dispatch: { received: maps.received[x.userId] || 0, carriers: maps.handling[x.userId] || 0, loads: maps.loads[x.userId] || 0, revenueCents: maps.revenue[x.userId] || 0 },
  }));
  const sum = (path) => rows.reduce((n, r) => n + path(r), 0);
  res.json({
    range: q.range, since, toAssign, transferred, rows, side,
    totals: {
      dials: sum((r) => r.sales.dials), added: sum((r) => r.sales.added), inTouch: sum((r) => r.sales.inTouch), signed: sum((r) => r.sales.signed),
      loads: sum((r) => r.dispatch.loads), revenueCents: sum((r) => r.dispatch.revenueCents),
    },
  });
}));

// ---------------------------------------------------------------------------
// Activity, leaderboard, board
// ---------------------------------------------------------------------------
r.get('/activity', ah(async (req, res) => {
  const m = await requireMembership(req);
  const q = parse(z.object({ ...pageQuery, type: z.string().max(40).optional() }), req.query);
  const visible = canViewTeam({ teamMembership: m });
  const where = visible ? { teamId: m.teamId } : { userId: req.user.id };
  if (q.type) where.type = q.type;
  const [items, total] = await Promise.all([
    prisma.activity.findMany({ where, orderBy: { createdAt: 'desc' }, ...paginate(q), include: { user: { select: { id: true, name: true } }, carrier: { select: { id: true, companyName: true, ownerId: true } } } }),
    prisma.activity.count({ where }),
  ]);
  res.json({ ...pageResult(items.map((a) => ({ ...a, metadata: undefined })), total, q), scope: visible ? 'team' : 'mine' });
}));

const METRICS = ['dials', 'downloaded', 'inTouch', 'followUps', 'opportunities', 'trials', 'customers'];

/** Activity metrics per user since `since`. */
export async function memberMetrics(userIds, since) {
  const g = (rows, key = 'userId') => Object.fromEntries(rows.map((x) => [x[key], x._count._all]));
  const [dials, downloaded, touchCalls, touchEmails, followUps, opps, trials, customers] = await Promise.all([
    prisma.call.groupBy({ by: ['userId'], where: { userId: { in: userIds }, calledAt: { gte: since } }, _count: { _all: true } }),
    prisma.carrier.groupBy({ by: ['ownerId'], where: { ownerId: { in: userIds }, createdAt: { gte: since } }, _count: { _all: true } }),
    prisma.call.groupBy({ by: ['userId'], where: { userId: { in: userIds }, calledAt: { gte: since }, outcome: { in: ['interested', 'call_back', 'follow_up', 'converted'] } }, _count: { _all: true } }),
    prisma.email.groupBy({ by: ['userId'], where: { userId: { in: userIds }, status: 'sent', sentAt: { gte: since } }, _count: { _all: true } }),
    prisma.followUp.groupBy({ by: ['userId'], where: { userId: { in: userIds }, createdAt: { gte: since } }, _count: { _all: true } }),
    prisma.opportunity.groupBy({ by: ['ownerId'], where: { ownerId: { in: userIds }, createdAt: { gte: since } }, _count: { _all: true } }),
    prisma.opportunity.groupBy({ by: ['ownerId'], where: { ownerId: { in: userIds }, trialStartedAt: { gte: since } }, _count: { _all: true } }),
    prisma.customer.groupBy({ by: ['ownerId'], where: { ownerId: { in: userIds }, signedAt: { gte: since } }, _count: { _all: true } }),
  ]);
  const maps = {
    dials: g(dials), downloaded: g(downloaded, 'ownerId'), touchCalls: g(touchCalls), touchEmails: g(touchEmails),
    followUps: g(followUps), opportunities: g(opps, 'ownerId'), trials: g(trials, 'ownerId'), customers: g(customers, 'ownerId'),
  };
  return Object.fromEntries(userIds.map((id) => [id, {
    dials: maps.dials[id] || 0,
    downloaded: maps.downloaded[id] || 0,
    inTouch: (maps.touchCalls[id] || 0) + (maps.touchEmails[id] || 0),
    followUps: maps.followUps[id] || 0,
    opportunities: maps.opportunities[id] || 0,
    trials: maps.trials[id] || 0,
    customers: maps.customers[id] || 0,
  }]));
}

const score = (x) => x.dials + x.downloaded * 0.25 + x.inTouch * 2 + x.followUps + x.opportunities * 5 + x.trials * 8 + x.customers * 15;

r.get('/leaderboard', ah(async (req, res) => {
  const q = parse(z.object({ range: z.enum(['week', 'month']).default('week'), mode: z.enum(['team', 'me']).default('team') }), req.query);
  const since = new Date(Date.now() - (q.range === 'week' ? 7 : 30) * DAY);
  const m = await myMembership(req.user.id);
  let members;
  if (q.mode === 'me' || !m) {
    members = [{ userId: req.user.id, role: m?.role ?? null, user: { name: req.user.name } }];
  } else {
    if (!m.team.leaderboardEnabled && !isLead(m)) throw forbidden('The leaderboard is turned off for this team');
    members = await prisma.teamMember.findMany({ where: { teamId: m.teamId }, include: { user: { select: { name: true } } } });
  }
  const metrics = await memberMetrics(members.map((x) => x.userId), since);
  const rows = members.map((x) => ({ userId: x.userId, name: x.user.name, role: x.role, me: x.userId === req.user.id, ...metrics[x.userId], score: Math.round(score(metrics[x.userId])) }))
    .sort((a, b) => b.score - a.score)
    .map((row, i) => ({ rank: i + 1, ...row }));
  const totals = Object.fromEntries(METRICS.map((k) => [k, rows.reduce((s, x) => s + x[k], 0)]));
  res.json({ range: q.range, mode: q.mode === 'me' || !m ? 'me' : 'team', since, rows, totals, team: m ? m.team.name : null });
}));

r.get('/board', ah(async (req, res) => {
  const m = await requireMembership(req);
  if (!m.team.leaderboardEnabled && !isLead(m)) throw forbidden('The team board is turned off for this team');
  const since = new Date(Date.now() - 7 * DAY);
  const members = await prisma.teamMember.findMany({ where: { teamId: m.teamId }, include: { user: { select: { name: true } } }, orderBy: { joinedAt: 'asc' } });
  const metrics = await memberMetrics(members.map((x) => x.userId), since);
  const rows = members.map((x) => ({ userId: x.userId, name: x.user.name, role: x.role, ...metrics[x.userId] }));
  const totals = Object.fromEntries(METRICS.map((k) => [k, rows.reduce((s, x) => s + x[k], 0)]));
  res.json({ team: m.team.name, since, rows, totals });
}));

export default r;
