// Demo copy only: puts one fictional demo user on an active Pro plan, so no "trial ended" banner shows in screenshots.
//   node tools/help-shots/demo-plan.mjs <path to the COPY of the demo database> <demo user email>
// Never point this at server/data/tutorial-demo.db or any real database.
const [db, email] = process.argv.slice(2);
if (!db || !email || /server[\\/]data[\\/]/.test(db)) { console.error('usage: demo-plan.mjs <copy.db> <email>  (a copy outside server/data only)'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const u = await prisma.user.findUniqueOrThrow({ where: { email } });
const plans = await prisma.plan.findMany();
const pro = plans.find((p) => /pro/i.test(p.key || p.name || '')) || plans[0];
const end = new Date(Date.now() + 30 * 864e5);
const sub = await prisma.subscription.findFirst({ where: { userId: u.id } });
const data = { status: 'active', planId: pro.id, currentPeriodStart: new Date(), currentPeriodEnd: end, trialEndsAt: null, cancelAtPeriodEnd: false };
if (sub) await prisma.subscription.update({ where: { id: sub.id }, data }); else await prisma.subscription.create({ data: { userId: u.id, ...data } });
console.log(email, 'is on', pro.name, 'until', end.toISOString().slice(0, 10));
process.exit(0);
