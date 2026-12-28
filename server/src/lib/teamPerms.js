import { HttpError } from './errors.js';

/**
 * Team permissions: what a member may do inside a team, on top of the work areas (lib/teamAreas.js).
 *
 * The owner and managers have every permission. For the other roles the owner sets each permission per role
 * (Team.rolePerms) and can change it for one member (TeamMember.perms). A permission nobody set uses DEFAULTS, which
 * keep what each role could do before permissions existed. Anyone not in a team has every permission.
 * The owner can also make roles with their own names (customRoles below).
 *
 * Client copy: client/src/lib/teamAreas.js (PERMS, PERM_GROUPS, PERM_PATHS).
 */
export const PERMS = {
  leads: { group: 'tools', area: 'sales', label: 'Find leads and import', help: 'Find leads, Find carriers, New authority and CSV import' },
  sequences: { group: 'tools', area: 'sales', label: 'Sequences and automations', help: 'Build sequences, enroll carriers and work the steps; automations' },
  invoices: { group: 'tools', area: 'dispatch', label: 'Invoices', help: 'Create, send and mark invoices paid' },
  reports: { group: 'tools', area: 'dispatch', label: 'Reports', help: 'Revenue, profit and payment reports' },
  viewAll: { group: 'data', label: 'See all team carriers', help: 'Read the carriers, loads and deals of every member' },
  editAll: { group: 'data', label: 'Change other members\' carriers', help: 'Edit carriers that belong to other members they can see' },
  deleteCarriers: { group: 'data', label: 'Delete carriers', help: 'Delete carriers they may change, one by one or in bulk' },
  export: { group: 'data', label: 'Export to CSV', help: 'Download carriers, invoices and reports as files' },
  manageMembers: { group: 'team', label: 'Invite and remove members', help: 'Send and revoke invitations, remove salespeople and dispatchers' },
  assign: { group: 'team', label: 'Assign signed carriers', help: 'Hand carriers that sales signed to a dispatcher in To assign' },
  overview: { group: 'team', label: 'See team numbers', help: 'The Overview tab with each member\'s calls, signed carriers, loads and revenue' },
};
export const PERM_KEYS = Object.keys(PERMS);
/** Roles whose permissions the owner sets. The owner and managers always have everything. */
export const PERM_ROLES = ['sales_lead', 'sales', 'dispatch_lead', 'dispatcher'];

const base = { leads: true, sequences: true, invoices: true, reports: true, viewAll: false, editAll: false, deleteCarriers: true, export: true, manageMembers: false, assign: false, overview: false };
export const DEFAULTS = {
  sales_lead: { ...base, overview: true },
  sales: { ...base },
  dispatch_lead: { ...base, assign: true, overview: true },
  dispatcher: { ...base },
};

function parseMap(raw) {
  if (!raw) return {};
  try {
    const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

/** Keep only known permissions with true/false values. */
export function cleanPerms(map) {
  const out = {};
  for (const k of PERM_KEYS) if (typeof map?.[k] === 'boolean') out[k] = map[k];
  return out;
}

/** What each role may do in this team: the defaults with the owner's changes on top. */
export function rolePerms(team) {
  const saved = parseMap(team?.rolePerms);
  return Object.fromEntries(PERM_ROLES.map((r) => [r, { ...DEFAULTS[r], ...cleanPerms(saved[r]) }]));
}

/** Serialize the owner's matrix for storage: only the entries that differ from the defaults. */
export function formatRolePerms(matrix) {
  const out = {};
  for (const r of PERM_ROLES) {
    const diff = Object.fromEntries(Object.entries(cleanPerms(matrix?.[r])).filter(([k, v]) => v !== DEFAULTS[r][k]));
    if (Object.keys(diff).length) out[r] = diff;
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}

/** Built-in roles a custom role can work like. */
export const CUSTOM_BASES = PERM_ROLES;
export const MAX_CUSTOM_ROLES = 20;
const BUILT_IN_NAMES = ['owner', 'manager', 'sales team lead', 'sales', 'dispatch team lead', 'dispatcher'];

/**
 * The team's custom roles: [{ id, name, base, areas, perms }]. A custom role has the owner's name, works like the
 * built-in role `base` (which side it is on, who gets signed carriers, who it leads) and has its own permissions
 * (`perms`: the differences from the base role's defaults) and starting work areas.
 */
export function customRoles(team) {
  let list = [];
  try { list = team?.customRoles ? JSON.parse(team.customRoles) : []; } catch { list = []; }
  if (!Array.isArray(list)) return [];
  return list
    .filter((r) => r && typeof r.id === 'string' && typeof r.name === 'string' && CUSTOM_BASES.includes(r.base))
    .map((r) => ({ id: r.id, name: r.name, base: r.base, areas: Array.isArray(r.areas) ? r.areas.filter((a) => a === 'sales' || a === 'dispatch') : [], perms: cleanPerms(r.perms) }));
}
export const formatCustomRoles = (list) => (list.length ? JSON.stringify(list) : null);
/** The member's custom role, or null (also when the role was deleted). */
export const customRoleOf = (m) => (m?.customRole ? customRoles(m.team).find((r) => r.id === m.customRole) || null : null);
/** The full permissions of a custom role. */
export const customRolePerms = (r) => ({ ...DEFAULTS[r.base], ...r.perms });
/** A reason the name cannot be used, or null. */
export function customRoleNameError(name, list, exceptId = null) {
  const n = name.trim().toLowerCase();
  if (BUILT_IN_NAMES.includes(n)) return 'That name is one of the built-in roles. Choose another name.';
  if (list.some((r) => r.id !== exceptId && r.name.trim().toLowerCase() === n)) return 'You already have a role with that name.';
  return null;
}

/** The member's own changes: { permission: true | false }. */
export const memberOverrides = (m) => cleanPerms(parseMap(m?.perms));
export const formatOverrides = (map) => { const c = cleanPerms(map); return Object.keys(c).length ? JSON.stringify(c) : null; };

const everything = () => Object.fromEntries(PERM_KEYS.map((k) => [k, true]));

/**
 * The permissions of a team membership (with `team` loaded when the role settings matter).
 * "See all team carriers" and "Invite and remove members" also follow the older member switches
 * (canViewTeamData, canManageMembers), so members who had them keep them.
 */
export function memberPerms(m) {
  if (!m || m.role === 'owner') return everything();
  if (m.role === 'manager') return { ...everything(), viewAll: m.canViewTeamData || m.team?.managersSeeAll !== false };
  const custom = customRoleOf(m);
  const role = custom ? customRolePerms(custom) : rolePerms(m.team)[m.role] || DEFAULTS.dispatcher;
  const own = memberOverrides(m);
  const out = { ...role, ...own };
  if (own.viewAll === undefined && m.canViewTeamData) out.viewAll = true;
  if (own.manageMembers === undefined && m.canManageMembers) out.manageMembers = true;
  return out;
}

/** True when the user may do `key`. Anyone not in a team may. */
export const teamCan = (user, key) => !user?.teamMembership || !!memberPerms(user.teamMembership)[key];

export function assertTeamPerm(user, key) {
  if (!teamCan(user, key)) throw new HttpError(403, `Your team owner has not given you "${PERMS[key].label}". Ask them to turn it on for you on the Team page.`, { code: 'PERM_OFF', perm: key });
}

/** Route guard for a team permission. `methods` limits it to some HTTP methods. */
export function requireTeamPerm(key, { methods = null } = {}) {
  return (req, res, next) => {
    if (!req.user || (methods && !methods.includes(req.method))) return next();
    try { assertTeamPerm(req.user, key); next(); } catch (e) { next(e); }
  };
}
