// Demo COPY only (batch 13): fills the fictional Northline Dispatch team so the Team screens are not empty.
const [db] = process.argv.slice(2);
if (!db || !/demo[\\/]b13[\\/]demo\.db$/.test(db)) { console.error('only the b13 copy'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db; process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const H = 3600e3, DAY = 864e5, now = Date.now();
const ago = (ms) => new Date(now - ms);
const maya = await prisma.user.findUniqueOrThrow({ where: { email: 'maya.17@northline-dispatch.test' } });
const jordan = await prisma.user.findUniqueOrThrow({ where: { email: 'jordan.reyes@northline-dispatch.test' } });
const team = await prisma.team.findFirstOrThrow({ where: { ownerId: maya.id } });
const PEOPLE = [
  ['Priya Shah', 'priya.shah@northline-dispatch.test', 'manager', null, 40, 2 * H],
  ['Marcus Hill', 'marcus.hill@northline-dispatch.test', 'sales', 'sales', 33, 35 * 60e3],
  ['Elena Cruz', 'elena.cruz@northline-dispatch.test', 'sales', 'sales', 26, 5 * H],
  ['Sam Ortiz', 'sam.ortiz@northline-dispatch.test', 'dispatcher', 'dispatch', 19, 26 * H],
];
await prisma.user.deleteMany({ where: { email: { in: PEOPLE.map((p) => p[1]) } } });
const U = { maya, jordan };
for (const [name, email, role, areas, joinedDays, seen] of PEOPLE) {
  const u = await prisma.user.create({ data: { email, name, passwordHash: jordan.passwordHash, roleId: jordan.roleId, emailVerifiedAt: ago(joinedDays * DAY), tourState: jordan.tourState, theme: 'light',
    timezone: 'America/Chicago', lastLoginAt: ago(seen), createdAt: ago((joinedDays + 3) * DAY), companyName: 'Northline Dispatch' } });
  await prisma.teamMember.create({ data: { teamId: team.id, userId: u.id, role, areas, canViewTeamData: role === 'manager', joinedAt: ago(joinedDays * DAY) } });
  U[name.split(' ')[0].toLowerCase()] = u;
}
await prisma.teamMember.update({ where: { userId: jordan.id }, data: { areas: 'dispatch', canViewTeamData: false, joinedAt: ago(37 * DAY) } });
await prisma.teamMember.update({ where: { userId: maya.id }, data: { joinedAt: ago(45 * DAY) } });
await prisma.user.update({ where: { id: jordan.id }, data: { lastLoginAt: ago(50 * 60e3), theme: 'light' } });
await prisma.user.update({ where: { id: maya.id }, data: { lastLoginAt: ago(5 * 60e3), theme: 'light' } });
await prisma.team.update({ where: { id: team.id }, data: { createdAt: ago(45 * DAY), handoffMode: 'manager', keepWorkOnLeave: true, membersSeeAll: false, managersSeeAll: true, leaderboardEnabled: true } });
await prisma.invitation.updateMany({ where: { teamId: team.id }, data: { createdAt: ago(37 * DAY), acceptedAt: ago(37 * DAY) } });
// Teams plan for the team, with room for two more people.
await prisma.subscription.deleteMany({ where: { OR: [{ userId: maya.id }, { teamId: team.id }] } });
await prisma.subscription.create({ data: { userId: maya.id, teamId: team.id, planId: 4, status: 'active', seats: 8, provider: 'manual', currentPeriodStart: ago(12 * DAY), currentPeriodEnd: new Date(now + 18 * DAY) } });

const stage = Object.fromEntries((await prisma.pipelineStage.findMany()).map((s) => [s.key, s.id]));
// name, city, state, equipment, trucks, owner, stage, handoff, assignee, signedAgo(h), handoffAgo(h), fee
const C = [
  ['BLUE HERON TRANSPORT LLC', 'Tupelo', 'MS', 'dry_van', 2, 'marcus', 'customer', 'pending', null, 3, 3, 6],
  ['TALLGRASS FREIGHT LINES LLC', 'Wichita', 'KS', 'reefer', 1, 'marcus', 'customer', 'pending', null, 27, 27, 5],
  ['LAKESHORE REEFER CO', 'Sandusky', 'OH', 'reefer', 2, 'elena', 'customer', 'pending', null, 50, 50, 7],
  ['IRONWOOD CARRIERS INC', 'Dothan', 'AL', 'flatbed', 3, 'marcus', 'customer', 'assigned', 'jordan', 5 * 24, 4 * 24, 6],
  ['PRAIRIE STAR TRUCKING LLC', 'Enid', 'OK', 'dry_van', 1, 'marcus', 'customer', 'assigned', 'sam', 10 * 24, 9 * 24, 5],
  ['REDBUD LOGISTICS LLC', 'Tulsa', 'OK', 'dry_van', 4, 'elena', 'customer', 'assigned', 'jordan', 16 * 24, 15 * 24, 6],
  ['STONEBRIDGE HAULERS LLC', 'Rome', 'GA', 'step_deck', 2, 'elena', 'customer', 'assigned', 'sam', 22 * 24, 21 * 24, 8],
  ['COPPER RIDGE HAULING LLC', 'Paducah', 'KY', 'dry_van', 2, 'marcus', 'customer', null, null, 40 * 24, null, 6],
  ['WILLOW BEND EXPRESS LLC', 'Conway', 'AR', 'dry_van', 1, 'marcus', 'opportunity', null, null],
  ['HARVEST MOON TRANSPORT', 'Salina', 'KS', 'reefer', 2, 'marcus', 'trial', null, null],
  ['SILVER PINE FREIGHT LLC', 'Hattiesburg', 'MS', 'flatbed', 1, 'marcus', 'prospecting', null, null],
  ['GRANITE PASS TRUCKING', 'Joplin', 'MO', 'dry_van', 3, 'marcus', 'sequence', null, null],
  ['EASTGATE CARRIERS LLC', 'Florence', 'SC', 'dry_van', 2, 'elena', 'opportunity', null, null],
  ['MAPLE HOLLOW FREIGHT', 'Findlay', 'OH', 'reefer', 1, 'elena', 'prospecting', null, null],
  ['TWIN FORKS TRANSPORT LLC', 'Bowling Green', 'KY', 'dry_van', 2, 'elena', 'lead', null, null],
];
const area = { MS: '662', KS: '316', OH: '419', AL: '334', OK: '580', GA: '706', KY: '270', AR: '501', MO: '417', SC: '843' };
await prisma.carrier.deleteMany({ where: { companyName: { in: C.map((c) => c[0]) } } });
const carriers = {};
for (const [i, [name, city, state, equipment, trucks, owner, st, handoff, assignee, signedH, handoffH, fee]] of C.entries()) {
  const first = name.split(' ')[0].toLowerCase();
  const c = await prisma.carrier.create({ data: {
    ownerId: U[owner].id, stageId: stage[st], companyName: name, dotNumber: String(5901300 + i * 2713), mcNumber: String(2201450 + i * 197), city: city.toUpperCase(), state,
    phone: `(${area[state]}) 555-01${String(20 + i * 4).padStart(2, '0')}`, email: `dispatch@${first}${name.split(' ')[1].toLowerCase()}.test`, equipment, fleetSize: trucks, drivers: trucks,
    authorityStatus: 'active', source: 'fmcsa_census', createdAt: ago((signedH ? signedH + 9 * 24 : (i + 1) * 9) * H), stageChangedAt: ago((signedH || 20) * H),
    soldById: st === 'customer' ? U[owner].id : null, handoffStatus: handoff, handoffAt: handoffH != null ? ago(handoffH * H) : null, assignedToId: assignee ? U[assignee].id : null, isFleet: st === 'customer',
    lastContactedAt: ago((i + 2) * H),
  } });
  carriers[name] = c;
  if (st === 'customer') await prisma.customer.create({ data: { carrierId: c.id, ownerId: U[owner].id, status: 'active', signedAt: ago(signedH * H), dispatchFeePercent: fee } });
  if (['opportunity', 'trial', 'customer'].includes(st)) await prisma.opportunity.create({ data: { carrierId: c.id, ownerId: U[owner].id, status: st === 'customer' ? 'won' : st === 'trial' ? 'trial' : 'open', estimatedValueCents: 90000 + i * 7000, dispatchFeePercent: fee || 6,
    trialStartedAt: st === 'trial' ? ago(2 * DAY) : null, closedAt: st === 'customer' ? ago(signedH * H) : null, createdAt: ago(((signedH || 60) + 60) * H) } });
}
// Calls and follow-ups in the last week (and some older ones for the 30-day view).
const OUT = ['no_answer', 'voicemail', 'interested', 'no_answer', 'call_back', 'busy', 'not_interested', 'voicemail', 'no_answer', 'follow_up', 'no_answer', 'interested'];
await prisma.call.deleteMany({ where: { userId: { in: [maya.id, U.priya.id] } } });
const mine = (who) => Object.values(carriers).filter((c) => c.ownerId === U[who].id);
const mayaCarriers = await prisma.carrier.findMany({ where: { ownerId: maya.id }, take: 6 });
const callPlan = [['marcus', 58, 96, mine('marcus')], ['elena', 41, 70, mine('elena')], ['maya', 9, 14, mayaCarriers], ['priya', 6, 11, mayaCarriers]];
for (const [who, week, month, list] of callPlan) {
  for (let i = 0; i < month; i++) {
    const t = i < week ? (i / week) * 6.6 * DAY + 20 * 60e3 : 7.2 * DAY + ((i - week) / (month - week)) * 21 * DAY;
    const o = OUT[(i * 5 + who.length) % OUT.length];
    await prisma.call.create({ data: { userId: U[who].id, carrierId: list[i % list.length].id, outcome: o, durationSec: o === 'no_answer' ? 0 : 45 + (i % 9) * 22, provider: 'google_voice', calledAt: ago(t) } });
  }
}
for (const [who, n] of [['marcus', 11], ['elena', 7], ['jordan', 4], ['sam', 3]]) {
  const list = who === 'jordan' || who === 'sam' ? Object.values(carriers).filter((c) => c.assignedToId === U[who].id) : mine(who);
  for (let i = 0; i < n; i++) await prisma.followUp.create({ data: { carrierId: list[i % list.length].id, userId: U[who].id, dueAt: new Date(now + (i + 1) * 9 * H), type: i % 3 ? 'call' : 'email', title: i % 3 ? 'Call back about lanes' : 'Send the agreement', createdAt: ago((i * 0.6 + 0.2) * DAY) } });
}
// Loads the dispatchers booked for the carriers they were handed.
const LANES = [['Dothan', 'AL', 'Memphis', 'TN', 412, 128000], ['Tulsa', 'OK', 'Dallas', 'TX', 258, 92000], ['Memphis', 'TN', 'Atlanta', 'GA', 383, 121000], ['Dallas', 'TX', 'Little Rock', 'AR', 319, 104000],
  ['Atlanta', 'GA', 'Charlotte', 'NC', 245, 89000], ['Enid', 'OK', 'Kansas City', 'MO', 344, 112000], ['Rome', 'GA', 'Nashville', 'TN', 209, 97000], ['Kansas City', 'MO', 'Omaha', 'NE', 186, 74000],
  ['Nashville', 'TN', 'Louisville', 'KY', 176, 69000], ['Little Rock', 'AR', 'Tulsa', 'OK', 276, 95000], ['Charlotte', 'NC', 'Savannah', 'GA', 252, 91000], ['Omaha', 'NE', 'Des Moines', 'IA', 135, 58000]];
const ST = ['delivered', 'paid', 'in_transit', 'delivered', 'booked', 'invoiced', 'delivered', 'planned', 'delivered', 'paid', 'delivered', 'invoiced'];
await prisma.load.deleteMany({ where: { ownerId: { in: [jordan.id, U.sam.id] } } });
let ref = 48210;
for (const [who, week, month] of [['jordan', 8, 19], ['sam', 5, 13]]) {
  const list = Object.values(carriers).filter((c) => c.assignedToId === U[who].id);
  for (let i = 0; i < month; i++) {
    const t = i < week ? (i / week) * 6.5 * DAY + 3 * H : 7.5 * DAY + ((i - week) / (month - week)) * 20 * DAY;
    const [oc, os, dc, ds, miles, rate] = LANES[(i * 3 + who.length) % LANES.length];
    const status = i < 2 ? ['in_transit', 'booked'][i] : ST[(i + who.length) % ST.length] === 'planned' ? 'delivered' : ST[(i + who.length) % ST.length];
    await prisma.load.create({ data: { ownerId: U[who].id, carrierId: list[i % list.length].id, referenceNumber: `NL-${ref++}`, originCity: oc, originState: os, destCity: dc, destState: ds, loadedMiles: miles, deadheadMiles: 20 + (i % 5) * 9,
      rateCents: rate + (i % 4) * 3500, status, equipment: 'dry_van', pickupDate: ago(t - 12 * H), deliveryDate: ago(t - 36 * H), createdAt: ago(t), dispatchFeePercent: 6 } });
  }
}
// Team activity feed.
await prisma.activity.updateMany({ where: { userId: { in: [maya.id, jordan.id] }, teamId: null }, data: { teamId: team.id } });
const A = [
  [0.4, 'marcus', 'call', 'Called Willow Bend Express LLC: interested', 'WILLOW BEND EXPRESS LLC'],
  [1.1, 'jordan', 'load', 'Load NL-48210 booked: Tulsa, OK to Dallas, TX', 'REDBUD LOGISTICS LLC'],
  [3, 'marcus', 'assignment', 'BLUE HERON TRANSPORT LLC is waiting for a dispatcher', 'BLUE HERON TRANSPORT LLC'],
  [3.1, 'marcus', 'stage_change', 'BLUE HERON TRANSPORT LLC moved to Customer', 'BLUE HERON TRANSPORT LLC'],
  [5, 'elena', 'email', 'Emailed Eastgate Carriers LLC: Dispatch agreement and next steps', 'EASTGATE CARRIERS LLC'],
  [7, 'sam', 'load', 'Load NL-48229 delivered: Enid, OK to Kansas City, MO', 'PRAIRIE STAR TRUCKING LLC'],
  [9, 'elena', 'call', 'Called Maple Hollow Freight: voicemail', 'MAPLE HOLLOW FREIGHT'],
  [22, 'marcus', 'follow_up', 'Follow-up scheduled with Granite Pass Trucking', 'GRANITE PASS TRUCKING'],
  [27, 'marcus', 'assignment', 'TALLGRASS FREIGHT LINES LLC is waiting for a dispatcher', 'TALLGRASS FREIGHT LINES LLC'],
  [28, 'priya', 'note', 'Note on Harvest Moon Transport: trial load went well, send the agreement', 'HARVEST MOON TRANSPORT'],
  [31, 'jordan', 'document', 'Uploaded a certificate of insurance for Ironwood Carriers Inc', 'IRONWOOD CARRIERS INC'],
  [50, 'elena', 'assignment', 'LAKESHORE REEFER CO is waiting for a dispatcher', 'LAKESHORE REEFER CO'],
  [96, 'maya', 'assignment', 'IRONWOOD CARRIERS INC handed to Jordan Reyes for dispatch', 'IRONWOOD CARRIERS INC'],
  [120, 'marcus', 'customer', 'IRONWOOD CARRIERS INC signed as a customer', 'IRONWOOD CARRIERS INC'],
  [216, 'priya', 'assignment', 'PRAIRIE STAR TRUCKING LLC handed to Sam Ortiz for dispatch', 'PRAIRIE STAR TRUCKING LLC'],
  [360, 'maya', 'assignment', 'REDBUD LOGISTICS LLC handed to Jordan Reyes for dispatch', 'REDBUD LOGISTICS LLC'],
  [456, 'sam', 'team', 'Sam Ortiz joined the team', null],
  [504, 'priya', 'assignment', 'STONEBRIDGE HAULERS LLC handed to Sam Ortiz for dispatch', 'STONEBRIDGE HAULERS LLC'],
  [624, 'elena', 'team', 'Elena Cruz joined the team', null],
  [792, 'marcus', 'team', 'Marcus Hill joined the team', null],
];
await prisma.activity.deleteMany({ where: { teamId: team.id, userId: { in: Object.values(U).map((u) => u.id) }, createdAt: { gte: ago(40 * DAY) } } });
for (const [h, who, type, summary, cn] of A) await prisma.activity.create({ data: { userId: U[who].id, teamId: team.id, carrierId: cn ? carriers[cn].id : null, type, summary, createdAt: ago(h * H) } });
await prisma.notification.deleteMany({ where: { userId: { in: Object.values(U).map((u) => u.id) } } });
console.log('ok', Object.keys(U), Object.keys(carriers).length);
process.exit(0);
