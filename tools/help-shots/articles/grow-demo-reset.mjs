// Demo COPY only: puts the fictional team back to its starting state before a capture run of the team articles
// (how-to-invite-your-team and how-to-hand-signed-carriers-to-dispatchers really accept an invitation and assign a carrier).
//   node tools/help-shots/articles/grow-demo-reset.mjs <path to the COPY of the demo database>
// Never point this at server/data/tutorial-demo.db or any real database.
const [db] = process.argv.slice(2);
if (!db || /server[\\/]data[\\/]/.test(db)) { console.error('usage: grow-demo-reset.mjs <copy.db>  (a copy outside server/data only)'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const LEO = 'leo.barnes@northline-dispatch.test';
const owner = await prisma.user.findUniqueOrThrow({ where: { email: 'maya.17@northline-dispatch.test' } });
const jordan = await prisma.user.findUniqueOrThrow({ where: { email: 'jordan.reyes@northline-dispatch.test' } });
const team = await prisma.team.findFirstOrThrow({ where: { ownerId: owner.id } });

// The invited person: an account of their own, not in any team, with no invitation yet.
await prisma.user.deleteMany({ where: { email: LEO } });
await prisma.invitation.deleteMany({ where: { email: LEO } });
await prisma.user.create({ data: { email: LEO, name: 'Leo Barnes', passwordHash: jordan.passwordHash, roleId: jordan.roleId, emailVerifiedAt: new Date(), tourState: jordan.tourState, theme: 'light', timezone: 'America/Chicago' } });
await prisma.activity.deleteMany({ where: { teamId: team.id, summary: { contains: 'Leo Barnes' } } });

// The carrier the handoff article signs and assigns: back to a trial that nobody has signed.
const stage = Object.fromEntries((await prisma.pipelineStage.findMany()).map((s) => [s.key, s.id]));
const c = await prisma.carrier.findFirstOrThrow({ where: { companyName: 'HARVEST MOON TRANSPORT' } });
await prisma.customer.deleteMany({ where: { carrierId: c.id } });
await prisma.carrier.update({ where: { id: c.id }, data: { stageId: stage.trial, soldById: null, handoffStatus: null, handoffAt: null, assignedToId: null, isFleet: false } });
await prisma.opportunity.updateMany({ where: { carrierId: c.id }, data: { status: 'trial', closedAt: null } });
await prisma.activity.deleteMany({ where: { carrierId: c.id, type: { in: ['assignment', 'stage_change', 'customer', 'opportunity'] }, createdAt: { gte: new Date(Date.now() - 20 * 3600e3) } } });
const members = (await prisma.teamMember.findMany({ where: { teamId: team.id }, select: { userId: true } })).map((m) => m.userId);
await prisma.notification.deleteMany({ where: { userId: { in: members } } });
await prisma.team.update({ where: { id: team.id }, data: { handoffMode: 'manager', roundRobinLastId: null } });
console.log('team reset:', members.length, 'members,', await prisma.carrier.count({ where: { handoffStatus: 'pending', ownerId: { in: members } } }), 'waiting to assign');
await new Promise((r) => setTimeout(r, 11000)); // the demo API caches sessions and plans for 10 s
process.exit(0);
