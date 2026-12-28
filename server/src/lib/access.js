import { prisma } from '../db.js';
import { notFound, forbidden } from './errors.js';
import { LEAD_AREA, memberAreas } from './teamAreas.js';
import { memberPerms } from './teamPerms.js';

/**
 * Tenant isolation rules
 * - Every CRM record has an ownerId (the dispatcher whose pipeline it belongs to).
 * - A user always sees their own records.
 * - Team owners/managers (when team.managersSeeAll), members granted canViewTeamData, and every member when the
 *   owner turned on team.membersSeeAll may READ records owned by other members of the same team.
 * - A carrier assigned to a member is readable and writable by them (sales hands signed carriers to dispatchers).
 * - A sales team lead and a dispatch team lead read and write the records of their own side: the members who have
 *   that work area (never the owner or a manager), plus carriers assigned to one of those members.
 * - Writes are allowed for the owner, the assigned dispatcher, a team owner/manager, the side's team lead, or a
 *   member with the team permission "Change other members' carriers" (for the members they can read).
 * - "See all team carriers" is a team permission too (lib/teamPerms.js): set per role, changed per member.
 * Platform admins do NOT get implicit access to private pipelines.
 */

export function teamRole(user) {
  return user.teamMembership?.role ?? null;
}

/** Owner or manager: leads the whole team. */
export function isTeamLead(user) {
  const r = teamRole(user);
  return r === 'owner' || r === 'manager';
}

/** The side a team lead runs ("sales" or "dispatch"), or null for everyone else. */
export function leadArea(user) {
  return LEAD_AREA[teamRole(user)] ?? null;
}

export async function teamMemberIds(user) {
  if (!user.teamMembership) return [user.id];
  if (user._teamIds) return user._teamIds;
  const rows = await prisma.teamMember.findMany({ where: { teamId: user.teamMembership.teamId }, select: { userId: true } });
  user._teamIds = rows.map((r) => r.userId);
  return user._teamIds;
}

/** A side lead's group: themselves and the members (not the owner or a manager) who have that work area. */
async function leadGroupIds(user) {
  const area = leadArea(user);
  if (!area) return [user.id];
  if (user._groupIds) return user._groupIds;
  const rows = await prisma.teamMember.findMany({ where: { teamId: user.teamMembership.teamId }, select: { userId: true, role: true, areas: true } });
  const ids = rows.filter((m) => m.role !== 'owner' && m.role !== 'manager' && memberAreas(m).includes(area)).map((m) => m.userId);
  user._groupIds = [...new Set([user.id, ...ids])];
  return user._groupIds;
}

/** True when the user reads every member's records. */
function seesWholeTeam(user) {
  const m = user.teamMembership;
  if (!m) return false;
  if (m.team?.membersSeeAll) return true;
  return memberPerms(m).viewAll;
}

/** True when the user has a "team" view at all: the whole team, or (a side lead) their own side. */
export function canViewTeam(user) {
  return seesWholeTeam(user) || !!leadArea(user);
}

/** The members whose records the user may read: the whole team, a side lead's group, or only the user. */
export async function visibleMemberIds(user) {
  if (seesWholeTeam(user)) return teamMemberIds(user);
  return leadGroupIds(user);
}

/** True when the member has the team permission to change other members' carriers (never the owner or a manager: they lead). */
export function editsOthers(user) {
  return !!user.teamMembership && !isTeamLead(user) && memberPerms(user.teamMembership).editAll;
}

/**
 * The members whose records the user may change: the whole team for the owner and managers, a side lead's group, and
 * for a member with "Change other members' carriers" everyone they can read.
 */
export async function writableMemberIds(user) {
  if (isTeamLead(user)) return teamMemberIds(user);
  if (editsOthers(user)) return [...new Set([...(await visibleMemberIds(user)), ...(await leadGroupIds(user))])];
  return leadGroupIds(user);
}

/** Owner ids whose data the user may read, for scope "mine" | "team". */
export async function readableOwnerIds(user, scope = 'mine') {
  if (scope === 'team' && canViewTeam(user)) return visibleMemberIds(user);
  return [user.id];
}

export async function ownerWhere(user, scope = 'mine', field = 'ownerId') {
  const ids = await readableOwnerIds(user, scope);
  return ids.length === 1 ? { [field]: ids[0] } : { [field]: { in: ids } };
}

export async function canReadOwner(user, ownerId) {
  if (ownerId === user.id) return true;
  if (!canViewTeam(user)) return false;
  return (await visibleMemberIds(user)).includes(ownerId);
}

export async function canWriteOwner(user, ownerId, assignedToId = null) {
  if (ownerId === user.id || assignedToId === user.id) return true;
  if (!isTeamLead(user) && !leadArea(user) && !editsOthers(user)) return false;
  const ids = await writableMemberIds(user);
  // A side lead also works the carriers handed to someone in their group (sales keeps the ownership).
  return ids.includes(ownerId) || (!!leadArea(user) && !!assignedToId && ids.includes(assignedToId));
}

/** True when a side lead reads a carrier because it is assigned to someone in their group. */
async function assignedInGroup(user, assignedToId) {
  if (!assignedToId || !leadArea(user)) return false;
  return (await leadGroupIds(user)).includes(assignedToId);
}

/**
 * True when `user` may read `carrier` ({ ownerId, assignedToId }). `user` needs `teamMembership` (with `team`) loaded,
 * as the session user has. Used where no request user exists, e.g. a public link checked against the link's owner.
 */
export async function userCanReadCarrier(user, carrier) {
  if (!user || !carrier) return false;
  return carrier.assignedToId === user.id || (await canReadOwner(user, carrier.ownerId)) || assignedInGroup(user, carrier.assignedToId);
}

/** Load a carrier the user may access, or throw 404 (never leak existence). */
export async function loadCarrier(user, id, { write = false, include } = {}) {
  const carrier = await prisma.carrier.findUnique({ where: { id: String(id) }, include });
  if (!carrier) throw notFound('Carrier not found');
  const readable = (await canReadOwner(user, carrier.ownerId)) || carrier.assignedToId === user.id || (await assignedInGroup(user, carrier.assignedToId))
    // The dispatch team lead opens a signed carrier that waits for a dispatcher (they pick who gets it).
    || (carrier.handoffStatus === 'pending' && teamRole(user) === 'dispatch_lead' && (await teamMemberIds(user)).includes(carrier.ownerId));
  if (!readable) throw notFound('Carrier not found');
  if (write && !(await canWriteOwner(user, carrier.ownerId, carrier.assignedToId))) throw forbidden('Read-only access to this carrier');
  return carrier;
}

/** Generic owned-record loader for models with an ownerId column. */
export async function loadOwned(model, user, id, { write = false, include, ownerField = 'ownerId' } = {}) {
  const row = await prisma[model].findUnique({ where: { id: String(id) }, include });
  if (!row) throw notFound();
  if (!(await canReadOwner(user, row[ownerField]))) throw notFound();
  if (write && !(await canWriteOwner(user, row[ownerField], null))) throw forbidden('Read-only access');
  return row;
}
