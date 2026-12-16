import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const { agent, registerUser, createAdmin, prisma } = await import('./helpers.js');
const { setSetting } = await import('../src/lib/settings.js');
const { invalidatePlans } = await import('../src/lib/plans.js');

const DAY = 86_400_000;
const pay = (userId, amountCents, daysAgo = 0, status = 'paid') => prisma.payment.create({
  data: { userId, amountCents, status, provider: 'manual', paidAt: new Date(Date.now() - daysAgo * DAY), createdAt: new Date(Date.now() - daysAgo * DAY) },
});

/** A visitor who opened the partner link, then signed up in the same browser. */
async function signUpThrough(code, n) {
  const a = await agent();
  const click = await a.post('/api/public/ref').send({ code });
  const res = await a.post('/api/auth/register').send({ name: `Student ${n}`, email: `student${Date.now()}${n}@example.test`, password: 'Passw0rd!x', acceptTerms: true });
  return { agent: a, click, user: res.body.user };
}

describe('partners: referral links, longer trial, commission', () => {
  let admin;
  let partner;
  beforeAll(async () => {
    admin = await createAdmin();
    await setSetting('app.trialDays', '14');
  });
  afterAll(async () => { await setSetting('app.trialDays', ''); invalidatePlans(); });

  it('an admin creates a partner with a link; bad and repeated codes are refused', async () => {
    const res = await admin.agent.post('/api/admin/partners').send({ name: 'Freight Academy', code: 'Freight-Academy', commissionPercent: 30, commissionMonths: 12, trialDays: 30 });
    expect(res.status).toBe(201);
    partner = res.body.partner;
    expect(partner).toMatchObject({ code: 'freight-academy', commissionPercent: 30, commissionMonths: 12, trialDays: 30, active: true, clicks: 0 });
    expect(partner.link).toMatch(/\/\?ref=freight-academy$/);
    expect(partner.stats).toMatchObject({ signups: 0, paying: 0, commissionCents: 0, owedCents: 0 });
    expect((await admin.agent.post('/api/admin/partners').send({ name: 'Copy', code: 'freight-academy', commissionPercent: 10 })).status).toBe(409);
    expect((await admin.agent.post('/api/admin/partners').send({ name: 'Bad', code: 'no spaces!', commissionPercent: 10 })).status).toBe(400);
    const user = await registerUser();
    expect((await user.agent.get('/api/admin/partners')).status).toBe(403);
  });

  it('a sign-up through the link is credited once and gets the partner trial; other sign-ups are not', async () => {
    const s = await signUpThrough('freight-academy', 1);
    expect(s.click.body.partner).toEqual({ name: 'Freight Academy', trialDays: 30 });
    expect(s.user.trial).toMatchObject({ active: true, daysLeft: 30 });
    const row = await prisma.user.findUnique({ where: { id: s.user.id } });
    expect(row).toMatchObject({ partnerId: partner.id, trialDays: 30 });
    expect(row.referredAt).toBeInstanceOf(Date);

    const plain = await registerUser();
    expect(plain.user.trial).toMatchObject({ daysLeft: 14 });
    expect((await prisma.user.findUnique({ where: { id: plain.user.id } })).partnerId).toBeNull();

    // An unknown code sets nothing; the sign-up page reads no offer.
    const a = await agent();
    expect((await a.post('/api/public/ref').send({ code: 'nobody' })).body.partner).toBeNull();
    expect((await a.get('/api/public/ref')).body.partner).toBeNull();
    const list = await admin.agent.get('/api/admin/partners');
    expect(list.body.partners.find((p) => p.id === partner.id)).toMatchObject({ clicks: 1, stats: { signups: 1, paying: 0 } });
  });

  it('the first partner link keeps the credit, and a turned-off partner gets none', async () => {
    const other = (await admin.agent.post('/api/admin/partners').send({ name: 'Second Channel', code: 'second', commissionPercent: 10 })).body.partner;
    const a = await agent();
    await a.post('/api/public/ref').send({ code: 'freight-academy' });
    expect((await a.post('/api/public/ref').send({ code: 'second' })).body.partner.name).toBe('Freight Academy');
    const res = await a.post('/api/auth/register').send({ name: 'Two Links', email: `two${Date.now()}@example.test`, password: 'Passw0rd!x', acceptTerms: true });
    expect((await prisma.user.findUnique({ where: { id: res.body.user.id } })).partnerId).toBe(partner.id);

    await admin.agent.patch(`/api/admin/partners/${other.id}`).send({ active: false }).expect(200);
    const off = await signUpThrough('second', 9);
    expect(off.click.body.partner).toBeNull();
    expect((await prisma.user.findUnique({ where: { id: off.user.id } })).partnerId).toBeNull();
  });

  it('commission counts paid payments inside the window; payouts reduce what is owed', async () => {
    const s = await signUpThrough('freight-academy', 2);
    await pay(s.user.id, 1499, 400); // first payment: starts the 12-month window
    await pay(s.user.id, 1499, 100);
    await pay(s.user.id, 1499, 10); // more than 12 months after the first: no commission
    await pay(s.user.id, 1499, 90, 'failed');
    const outsider = await registerUser();
    await pay(outsider.user.id, 9999, 5);

    let p = (await admin.agent.get('/api/admin/partners')).body.partners.find((x) => x.id === partner.id);
    expect(p.stats).toMatchObject({ signups: 3, paying: 1, revenueCents: 2998, commissionCents: 900, paidOutCents: 0, owedCents: 900 });

    const paid = await admin.agent.post(`/api/admin/partners/${partner.id}/payouts`).send({ amountCents: 500, note: 'Wise, December' });
    expect(paid.status).toBe(201);
    expect(paid.body.partner.stats).toMatchObject({ paidOutCents: 500, owedCents: 400 });

    const detail = await admin.agent.get(`/api/admin/partners/${partner.id}/referrals`);
    expect(detail.body.referrals).toHaveLength(3);
    expect(detail.body.referrals.find((r) => r.id === s.user.id).paidCents).toBe(4497);
    expect(detail.body.payouts[0]).toMatchObject({ amountCents: 500, note: 'Wise, December' });

    // Commission on every payment when there is no window.
    await admin.agent.patch(`/api/admin/partners/${partner.id}`).send({ commissionMonths: null }).expect(200);
    p = (await admin.agent.get('/api/admin/partners')).body.partners.find((x) => x.id === partner.id);
    expect(p.stats).toMatchObject({ revenueCents: 4497, commissionCents: 1350 });
  });

  it('the partner sees totals for its own account only, never the people', async () => {
    const owner = await registerUser();
    expect((await owner.agent.get('/api/partner/me')).body).toEqual({ partner: null });
    expect((await admin.agent.patch(`/api/admin/partners/${partner.id}`).send({ accountEmail: 'nobody@example.test' })).status).toBe(400);
    await admin.agent.patch(`/api/admin/partners/${partner.id}`).send({ accountEmail: owner.email }).expect(200);
    const me = await owner.agent.get('/api/partner/me');
    expect(me.status).toBe(200);
    expect(me.body.partner).toMatchObject({ name: 'Freight Academy', code: 'freight-academy', commissionPercent: 30 });
    expect(me.body.stats).toMatchObject({ signups: 3, paying: 1, paidOutCents: 500 });
    expect(me.body.payouts).toHaveLength(1);
    expect(JSON.stringify(me.body)).not.toMatch(/example\.test|Student/);
    // The partner's own account is never credited to itself.
    const row = await prisma.user.findUnique({ where: { id: owner.user.id } });
    expect(row.partnerId).toBeNull();
  });

  it('the longer trial locks on its own day, not the normal one', async () => {
    const { trialState } = await import('../src/services/billing/trial.js');
    const start = new Date('2027-03-01T00:00:00Z');
    const at = (days) => new Date(start.getTime() + days * DAY);
    const student = { createdAt: start, trialDays: 30 };
    expect(trialState(student, 14, at(20))).toMatchObject({ active: true, locked: false, daysLeft: 10 });
    expect(trialState(student, 14, at(31))).toMatchObject({ active: false, locked: true });
    expect(trialState({ createdAt: start, trialDays: null }, 14, at(20))).toMatchObject({ active: false, locked: true });
    // A partner trial shorter than the normal one never shortens it, and a trial that is off stays off.
    expect(trialState({ createdAt: start, trialDays: 7 }, 14, at(10))).toMatchObject({ active: true });
    expect(trialState(student, 0, at(5))).toMatchObject({ enabled: false, locked: false });
  });
});
