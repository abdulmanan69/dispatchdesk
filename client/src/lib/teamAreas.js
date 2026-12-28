/**
 * Team work areas (server: lib/teamAreas.js). A team manager turns "Leads & sales" and "Dispatch" on per member;
 * the pages of an area leave the menu and show a notice for members without it. Anyone not in a team, owners,
 * managers and members whose areas were never set use everything.
 */
export const AREAS = ['sales', 'dispatch'];
export const AREA_LABEL = { sales: 'Leads & sales', dispatch: 'Dispatch' };
export const AREA_HELP = {
  sales: 'Find leads, find carriers, new authority, CSV import, prospecting, power dialer, call scripts, sequences, opportunities and automations',
  dispatch: 'Today, loads, rate calculator, fleet map, brokers, invoices, reports, truck posts and dispatch tools',
};

/** Team roles (server: lib/teamAreas.js). The owner is made by transfer; the rest are given on the Team page. */
export const ROLE_LABEL = { owner: 'Owner', manager: 'Manager', sales_lead: 'Sales team lead', sales: 'Sales', dispatch_lead: 'Dispatch team lead', dispatcher: 'Dispatcher' };
/** The role inside a sentence: "you are the owner", "invited as a dispatcher". */
export const ROLE_PHRASE = { owner: 'the owner', manager: 'a manager', sales_lead: 'the sales team lead', sales: 'a salesperson', dispatch_lead: 'the dispatch team lead', dispatcher: 'a dispatcher' };
/** Roles only the owner gives or takes away. */
export const OWNER_GIVEN = ['manager', 'sales_lead', 'dispatch_lead'];

/** App pages that belong to an area (a page and everything under it). */
export const AREA_PATHS = {
  sales: ['/app/lead-generator', '/app/discover', '/app/new-authority', '/app/import', '/app/prospecting', '/app/dialer', '/app/call-scripts', '/app/sequences', '/app/opportunities', '/app/automations'],
  dispatch: ['/app/today', '/app/brokers', '/app/fleet', '/app/loads', '/app/invoices', '/app/reports', '/app/truck-posts', '/app/tools'],
};

export const hasArea = (user, area) => {
  const areas = user?.team?.areas;
  return !Array.isArray(areas) || areas.includes(area);
};

/** The area an app path belongs to, or null for shared pages. */
export function areaOfPath(path) {
  for (const area of AREAS) {
    if (AREA_PATHS[area].some((p) => path === p || path.startsWith(`${p}/`))) return area;
  }
  return null;
}

/**
 * Team permissions (server: lib/teamPerms.js). The owner sets them per role and can change them for one member.
 * The owner and managers have every permission, and so does anyone not in a team.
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
export const PERM_GROUPS = [['tools', 'Tools'], ['data', 'Carriers and data'], ['team', 'Team']];
/** Roles whose permissions the owner sets. */
export const PERM_ROLES = ['sales_lead', 'sales', 'dispatch_lead', 'dispatcher'];

/** App pages a tool permission opens (a page and everything under it). */
export const PERM_PATHS = {
  leads: ['/app/lead-generator', '/app/discover', '/app/new-authority', '/app/import'],
  sequences: ['/app/sequences', '/app/automations'],
  invoices: ['/app/invoices'],
  reports: ['/app/reports'],
};

export const teamCan = (user, key) => {
  const perms = user?.team?.perms;
  return !perms || perms[key] !== false;
};

/** The permission an app path needs, or null. */
export function permOfPath(path) {
  for (const [key, paths] of Object.entries(PERM_PATHS)) {
    if (paths.some((p) => path === p || path.startsWith(`${p}/`))) return key;
  }
  return null;
}
