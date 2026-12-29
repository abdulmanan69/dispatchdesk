// Demo copy only: fictional billing, trial, code and partner data for the Account help articles.
//   node tools/help-shots/articles/account-demo-data.mjs <path to the COPY of the demo database> <state> [email]
// States:
//   base             manual payment provider with obviously fictional payment details, plan rows as the code defaults
//   trial <email>    the user has no plan and a free trial with 9 days left
//   ended <email>    the user has no plan and a free trial that ended
//   code             a fictional plan code (DEMO-3-MONTHS) that gives Pro for 3 months
//   approve <email>  confirms the user's reported manual payment, as an administrator would
//   partner <email>  makes the user a partner with fictional sign-ups, payments and one payout
//   partner-doc <email>  sends that partner the starter agreement, waiting for a signature
//   tokens <email>   removes the user's extension tokens
// Never point this at server/data/tutorial-demo.db or any real database.
const [db, state, email] = process.argv.slice(2);
if (!db || !state || /server[\\/]data[\\/]/.test(db)) { console.error('usage: account-demo-data.mjs <copy.db> <state> [email]  (a copy outside server/data only)'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.env.APP_URL ||= 'https://dispatchdeskcrm.com'; // links written into demo rows read like the live site
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const DAY = 86_400_000;
const user = async () => prisma.user.findUniqueOrThrow({ where: { email } });
const set = (key, value) => prisma.systemSetting.upsert({ where: { key }, create: { key, value, secret: false }, update: { value, secret: false } });

/** Removes every plan, payment and code use of one user. */
async function clearBilling(u) {
  await prisma.couponRedemption.deleteMany({ where: { userId: u.id } });
  await prisma.manualPayment.deleteMany({ where: { userId: u.id } });
  await prisma.payment.deleteMany({ where: { userId: u.id } });
  await prisma.subscription.deleteMany({ where: { userId: u.id } });
  await prisma.notification.deleteMany({ where: { userId: u.id, type: { in: ['billing', 'plan_gift', 'trial_t3', 'trial_t1', 'trial_ended'] } } });
}

if (state === 'base') {
  const { DEFAULT_PLANS } = await import('file:///D:/dispatch/server/src/bootstrap.js');
  for (const p of DEFAULT_PLANS) {
    const data = { perSeat: false, minSeats: 1, trialDays: 0, advancedReports: false, trainingIncluded: false, teamFeatures: false, leadGenAutoRun: false, active: true, ...p };
    await prisma.plan.update({ where: { key: p.key }, data });
  }
  await set('billing.provider', 'manual');
  await set('manual.bank', 'Bank: Example Bank (demo)\nAccount name: DEMO ONLY - NOT A REAL ACCOUNT\nAccount number: 0000 0000 0000\nSWIFT: DEMOXXXX');
  await set('manual.usdt', 'Network: TRON (TRC20)\nWallet address: DEMO-ADDRESS-NOT-A-REAL-WALLET');
  await set('manual.taptapsend', 'Recipient: DEMO ONLY - NOT A REAL RECIPIENT\nPhone: (555) 010-0000');
  await set('manual.note', 'Demo details for the help pictures. Your Billing page shows the real ones.');
  await set('manual.usdtAutoConfirm', 'false');
  console.log('manual provider, fictional payment details and default plan rows are set');
} else if (state === 'trial' || state === 'ended') {
  const u = await user();
  await clearBilling(u);
  const createdAt = state === 'trial' ? new Date(Date.now() - 5 * DAY - 3_600_000) : new Date(Date.now() - 17 * DAY);
  await prisma.user.update({ where: { id: u.id }, data: { createdAt, trialDays: null, theme: 'light' } });
  console.log(email, state === 'trial' ? 'has a free trial with 9 days left' : 'has a free trial that ended');
} else if (state === 'code') {
  await prisma.coupon.deleteMany({ where: { code: 'DEMO-3-MONTHS' } });
  await prisma.coupon.create({ data: { code: 'DEMO-3-MONTHS', kind: 'plan', description: 'Help Center demo code', planKey: 'pro', planMonths: 3, active: true } });
  console.log('plan code DEMO-3-MONTHS gives Pro for 3 months');
} else if (state === 'approve') {
  const u = await user();
  const { approveManualPayment } = await import('file:///D:/dispatch/server/src/services/billing/manual.js');
  const claim = await prisma.manualPayment.findFirstOrThrow({ where: { userId: u.id, status: 'submitted' }, orderBy: { createdAt: 'desc' } });
  const admin = await prisma.user.findFirst({ where: { role: { key: 'super_admin' } } });
  const out = await approveManualPayment(admin?.id || null, claim.id);
  console.log(email, 'payment', claim.reference, 'confirmed; plan ends', out.endsAt.toISOString().slice(0, 10));
} else if (state === 'partner') {
  const u = await user();
  const old = await prisma.partner.findFirst({ where: { OR: [{ userId: u.id }, { code: 'northline-demo' }] } });
  if (old) {
    await prisma.user.deleteMany({ where: { partnerId: old.id, email: { endsWith: '@partner-demo.test' } } });
    await prisma.partner.delete({ where: { id: old.id } });
  }
  const p = await prisma.partner.create({ data: { code: 'northline-demo', name: 'Northline Dispatch', userId: u.id, trialDays: 30, clicks: 184, active: true } });
  const role = await prisma.role.findFirstOrThrow({ where: { key: 'dispatcher' } });
  // Sign-ups by month (months back from now) and how many monthly payments each made.
  const people = [[3, 3], [3, 2], [2, 2], [2, 2], [2, 0], [1, 1], [1, 1], [1, 0], [0, 1], [0, 0], [0, 0]];
  // Fictional people. The partner page shows a short name ("Ava B.") and a masked email.
  const names = ['Ava Brooks', 'Noah Carter', 'Mia Dalton', 'Liam Ellis', 'Zoe Foster', 'Eli Grant', 'Ivy Hayes', 'Max Irwin', 'Lea Jensen', 'Sam Keller', 'Uma Lowe'];
  const pro = await prisma.plan.findFirstOrThrow({ where: { key: 'pro' } });
  let i = 0;
  for (const [back, paid] of people) {
    i += 1;
    const at = new Date(Date.now() - back * 30 * DAY - i * DAY);
    const first = names[i - 1].split(' ')[0].toLowerCase();
    const r = await prisma.user.create({ data: { email: `${first}.${String(i).padStart(2, '0')}@partner-demo.test`, passwordHash: 'x', name: names[i - 1], roleId: role.id, partnerId: p.id, referredAt: at, createdAt: at } });
    let last = null;
    for (let k = 0; k < paid; k += 1) {
      const when = new Date(Math.min(Date.now() - DAY, at.getTime() + (14 + k * 30) * DAY));
      last = when;
      await prisma.payment.create({ data: { userId: r.id, provider: 'manual', amountCents: 2000, status: 'paid', description: 'Pro, 1 month', paidAt: when, createdAt: when } });
    }
    // A payment in the last 40 days: the plan is still live, so the person shows as Paying.
    if (last && Date.now() - last.getTime() < 40 * DAY) await prisma.subscription.create({ data: { userId: r.id, planId: pro.id, status: 'active', provider: 'manual' } });
  }
  await prisma.partnerPayout.create({ data: { partnerId: p.id, amountCents: 1500, note: 'Demo payout', paidAt: new Date(Date.now() - 20 * DAY) } });
  console.log(email, 'is a partner with', people.length, 'fictional sign-ups');
} else if (state === 'partner-doc') {
  const u = await user();
  const p = await prisma.partner.findUniqueOrThrow({ where: { userId: u.id } });
  const { STARTER_TEMPLATE, fillTemplate } = await import('file:///D:/dispatch/server/src/services/partnerDocs.js');
  await prisma.partnerDocument.deleteMany({ where: { partnerId: p.id } });
  await prisma.partnerDocument.create({ data: { partnerId: p.id, ...(await fillTemplate(STARTER_TEMPLATE, p)) } });
  console.log(email, 'has one document waiting for a signature');
} else if (state === 'tokens') {
  const u = await user();
  await prisma.apiToken.deleteMany({ where: { userId: u.id } });
  console.log(email, 'has no extension tokens');
} else {
  console.error('unknown state', state); process.exit(1);
}
process.exit(0);
