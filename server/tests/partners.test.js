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

  it('the partner sees its own numbers and the people it referred, with a short name and a hidden email', async () => {
    const owner = await registerUser();
    expect((await owner.agent.get('/api/partner/me')).body).toEqual({ partner: null });
    expect((await admin.agent.patch(`/api/admin/partners/${partner.id}`).send({ accountEmail: 'nobody@example.test' })).status).toBe(400);
    await admin.agent.patch(`/api/admin/partners/${partner.id}`).send({ accountEmail: owner.email }).expect(200);
    const me = await owner.agent.get('/api/partner/me');
    expect(me.status).toBe(200);
    expect(me.body.partner).toMatchObject({ name: 'Freight Academy', code: 'freight-academy', commissionPercent: 30 });
    expect(me.body.stats).toMatchObject({ signups: 3, paying: 1, paidOutCents: 500 });
    expect(me.body.payouts).toHaveLength(1);
    // The people: a short name and a masked email. Never the full email, the full name or the account id.
    expect(me.body.referrals).toHaveLength(3);
    const ids = (await prisma.user.findMany({ where: { partnerId: partner.id }, select: { id: true, email: true } }));
    const text = JSON.stringify(me.body);
    for (const u of ids) { expect(text).not.toContain(u.id); expect(text).not.toContain(u.email); }
    for (const r of me.body.referrals) {
      expect(r.name).toMatch(/^\S+ \S\.$/);
      expect(r.email).toMatch(/^[st]\*\*\*@example\.test$/);
      expect(Object.keys(r).sort()).toEqual(['commissionCents', 'commissionUntil', 'email', 'firstPaidAt', 'joinedAt', 'key', 'name', 'paidCents', 'status', 'trialEndsAt']);
    }
    const paid = me.body.referrals.filter((r) => r.paidCents > 0);
    expect(paid).toHaveLength(1);
    expect(paid[0].commissionCents).toBe(me.body.stats.commissionCents);
    expect(paid[0].status).toBe('stopped'); // paid before, no live plan
    expect(me.body.referrals.filter((r) => r.status === 'trial')).toHaveLength(2);
    expect(me.body.stats.counts).toMatchObject({ all: 3, stopped: 1, trial: 2, paying: 0 });
    expect(me.body.stats.last30.signups).toBe(3);
    // The session says this account is a partner, so the menu shows the page.
    expect((await owner.agent.get('/api/auth/me')).body.user.partner).toBe(true);
    expect((await admin.agent.get('/api/auth/me')).body.user.partner).toBe(false);
    // The partner's own account is never credited to itself.
    const row = await prisma.user.findUnique({ where: { id: owner.user.id } });
    expect(row.partnerId).toBeNull();
  });

  it('one partner never sees another partner\'s people or money', async () => {
    const other = (await admin.agent.post('/api/admin/partners').send({ name: 'Road School', code: 'road-school', commissionPercent: 10 })).body.partner;
    const b = await signUpThrough('road-school', 9);
    await pay(b.user.id, 5000, 1);
    const owner2 = await registerUser();
    await admin.agent.patch(`/api/admin/partners/${other.id}`).send({ accountEmail: owner2.email }).expect(200);
    const me = (await owner2.agent.get('/api/partner/me')).body;
    expect(me.partner.code).toBe('road-school');
    expect(me.referrals).toHaveLength(1);
    expect(me.stats).toMatchObject({ signups: 1, paying: 1, revenueCents: 5000, commissionCents: 500 });
    // A referred customer is not a partner and sees nothing.
    expect((await b.agent.get('/api/partner/me')).body).toEqual({ partner: null });
    // Signed out: no partner data at all.
    expect((await (await agent()).get('/api/partner/me')).status).toBe(401);
    // The link of an account cannot be given to a second partner.
    expect((await admin.agent.patch(`/api/admin/partners/${partner.id}`).send({ accountEmail: owner2.email })).status).toBe(409);
  });

  it('a partner added by contact email gets the page after signing up and confirming that email', async () => {
    const email = `coach${Date.now()}@example.test`;
    await admin.agent.post('/api/admin/partners').send({ name: 'Coach Lee', code: 'coach-lee', commissionPercent: 15, contactEmail: email }).expect(201);
    const a = await agent();
    const reg = await a.post('/api/auth/register').send({ name: 'Coach Lee', email, password: 'Passw0rd!x', acceptTerms: true });
    // Not confirmed yet: the address proves nothing, so no partner page.
    await prisma.user.update({ where: { id: reg.body.user.id }, data: { emailVerifiedAt: null } });
    expect((await a.get('/api/partner/me')).body).toEqual({ partner: null });
    await prisma.user.update({ where: { id: reg.body.user.id }, data: { emailVerifiedAt: new Date() } });
    const me = (await a.get('/api/partner/me')).body;
    expect(me.partner).toMatchObject({ code: 'coach-lee', commissionPercent: 15 });
    expect((await prisma.partner.findUnique({ where: { code: 'coach-lee' } })).userId).toBe(reg.body.user.id);
  });

  it('a referred account shows as paying while its plan is live', async () => {
    const { partnerReferrals, shortName, maskEmail } = await import('../src/services/partners.js');
    expect(shortName('Maria Elena Gonzalez')).toBe('Maria G.');
    expect(shortName('  ')).toBe('New account');
    expect(maskEmail('maria@gmail.com')).toBe('m***@gmail.com');
    const row = await prisma.partner.findUnique({ where: { code: 'road-school' } });
    const u = await prisma.user.findFirst({ where: { partnerId: row.id } });
    const plan = await prisma.plan.findFirst({ where: { key: 'pro' } });
    await prisma.subscription.create({ data: { userId: u.id, planId: plan.id, status: 'active' } });
    const out = await partnerReferrals(row);
    expect(out.referrals[0]).toMatchObject({ status: 'paying', paidCents: 5000, commissionCents: 500, commissionUntil: null });
    expect(out.counts.paying).toBe(1);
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

describe('partner documents: templates, auto-filled agreements, signing on the web', () => {
  let admin;
  let template;
  let partner;
  let owner;
  let doc;
  beforeAll(async () => { admin = await createAdmin(); });

  it('an admin keeps templates; the first one is the default; other accounts cannot read them', async () => {
    const list = await admin.agent.get('/api/admin/partner-templates');
    expect(list.status).toBe(200);
    expect(list.body.starter.body).toContain('{{partner_name}}');
    expect(list.body.fields.map((f) => f.key)).toContain('commission_terms');
    const res = await admin.agent.post('/api/admin/partner-templates').send({ name: 'Agreement for {{partner_name}}', body: 'Between {{company_name}} and {{partner_name}} ({{partner_email}}).\nLink: {{partner_link}}\nPay: {{commission_terms}}.\n{{trial_terms}}\nUnknown: {{not_a_field}}', isDefault: false });
    expect(res.status).toBe(201);
    template = res.body.template;
    expect(template.isDefault).toBe(true);
    const second = (await admin.agent.post('/api/admin/partner-templates').send({ name: 'Short', body: 'Short text', isDefault: true })).body.template;
    expect((await admin.agent.get('/api/admin/partner-templates')).body.templates.filter((t) => t.isDefault).map((t) => t.id)).toEqual([second.id]);
    await admin.agent.patch(`/api/admin/partner-templates/${template.id}`).send({ isDefault: true }).expect(200);
    await admin.agent.delete(`/api/admin/partner-templates/${second.id}`).expect(200);
    expect((await admin.agent.post('/api/admin/partner-templates').send({ name: '', body: '' })).status).toBe(400);
    const user = await registerUser();
    expect((await user.agent.get('/api/admin/partner-templates')).status).toBe(403);
  });

  it('a new partner made with a template gets the agreement filled in with its own name, link and terms', async () => {
    owner = await registerUser();
    const res = await admin.agent.post('/api/admin/partners').send({ name: 'Haul School', code: 'haul-school', commissionPercent: 25, commissionMonths: 6, trialDays: 30, accountEmail: owner.email, templateId: template.id });
    expect(res.status).toBe(201);
    partner = res.body.partner;
    expect(partner.agreement).toBe('waiting');
    expect(res.body.emailSent).toBe(false); // no platform email in tests: said so, not pretended
    doc = res.body.document;
    expect(doc).toMatchObject({ title: 'Agreement for Haul School', status: 'sent' });
    expect(doc.body).toContain(`Haul School (${owner.email})`);
    expect(doc.body).toMatch(/Link: .*\/\?ref=haul-school/);
    expect(doc.body).toContain('25% of what the accounts credited to the partner pay, for the first 6 months');
    expect(doc.body).toContain('30-day free trial');
    expect(doc.body).toContain('{{not_a_field}}'); // a mistyped field stays visible
    expect((await admin.agent.post('/api/admin/partners').send({ name: 'X', code: 'x-school', commissionPercent: 5, templateId: 'missing' })).status).toBe(400);
    expect(await prisma.partner.findUnique({ where: { code: 'x-school' } })).toBeNull();
    expect((await admin.agent.get('/api/admin/partners')).body.partners.find((p) => p.id === partner.id).agreement).toBe('waiting');
  });

  it('the partner reads the document and signs it by typing a name; the signature is recorded once', async () => {
    const me = (await owner.agent.get('/api/partner/me')).body;
    expect(me.documents).toEqual([expect.objectContaining({ id: doc.id, status: 'sent', signedAt: null })]);
    expect(me.documents[0].body).toBeUndefined();
    expect((await owner.agent.get(`/api/partner/documents/${doc.id}`)).body.document.body).toBe(doc.body);
    expect((await owner.agent.post(`/api/partner/documents/${doc.id}/sign`).send({ name: 'Dana Reed', agree: false })).status).toBe(400);
    expect((await owner.agent.post(`/api/partner/documents/${doc.id}/sign`).send({ name: '', agree: true })).status).toBe(400);
    const signed = await owner.agent.post(`/api/partner/documents/${doc.id}/sign`).send({ name: 'Dana Reed', agree: true });
    expect(signed.status).toBe(200);
    expect(signed.body.document).toMatchObject({ status: 'signed', signerName: 'Dana Reed' });
    expect((await owner.agent.post(`/api/partner/documents/${doc.id}/sign`).send({ name: 'Someone Else', agree: true })).status).toBe(409);
    const row = (await admin.agent.get(`/api/admin/partners/${partner.id}/documents`)).body.documents[0];
    expect(row).toMatchObject({ status: 'signed', signerName: 'Dana Reed', signerEmail: owner.email, intact: true });
    expect(row.bodyHash).toMatch(/^[0-9a-f]{64}$/);
    expect(row.signerIp).toBeTruthy();
    expect((await admin.agent.get('/api/admin/partners')).body.partners.find((p) => p.id === partner.id).agreement).toBe('signed');
    // A signed document cannot be cancelled.
    expect((await admin.agent.post(`/api/admin/partners/${partner.id}/documents/${doc.id}/void`)).status).toBe(409);
  });

  it('another document can be sent, changed before sending, and cancelled while it waits', async () => {
    const preview = await admin.agent.post(`/api/admin/partners/${partner.id}/documents/preview`).send({ templateId: template.id });
    expect(preview.body.title).toBe('Agreement for Haul School');
    expect(await prisma.partnerDocument.count({ where: { partnerId: partner.id } })).toBe(1);
    const sent = await admin.agent.post(`/api/admin/partners/${partner.id}/documents`).send({ title: 'Addendum', body: `${preview.body.body}\nExtra line.`, templateId: template.id });
    expect(sent.status).toBe(201);
    expect((await owner.agent.get('/api/partner/me')).body.documents).toHaveLength(2);
    await admin.agent.post(`/api/admin/partners/${partner.id}/documents/${sent.body.document.id}/void`).expect(200);
    expect((await owner.agent.get('/api/partner/me')).body.documents).toHaveLength(1);
    expect((await owner.agent.get(`/api/partner/documents/${sent.body.document.id}`)).status).toBe(404);
    expect((await owner.agent.post(`/api/partner/documents/${sent.body.document.id}/sign`).send({ name: 'Dana Reed', agree: true })).status).toBe(404);
  });

  it('one partner never reads or signs another partner\'s document', async () => {
    const owner2 = await registerUser();
    const other = (await admin.agent.post('/api/admin/partners').send({ name: 'Lane Club', code: 'lane-club', commissionPercent: 10, accountEmail: owner2.email, templateId: template.id })).body;
    expect((await owner.agent.get(`/api/partner/documents/${other.document.id}`)).status).toBe(404);
    expect((await owner.agent.post(`/api/partner/documents/${other.document.id}/sign`).send({ name: 'Dana Reed', agree: true })).status).toBe(404);
    const plain = await registerUser();
    expect((await plain.agent.get(`/api/partner/documents/${other.document.id}`)).status).toBe(404);
    expect((await (await agent()).get(`/api/partner/documents/${other.document.id}`)).status).toBe(401);
    expect((await prisma.partnerDocument.findUnique({ where: { id: other.document.id } })).status).toBe('sent');
    // A partner whose own free trial has ended is read-only everywhere else, and can still sign.
    await setSetting('app.trialDays', '14');
    invalidatePlans();
    await prisma.user.update({ where: { email: owner2.email }, data: { createdAt: new Date(Date.now() - 60 * DAY) } });
    try {
      expect((await owner2.agent.post('/api/carriers').send({ legalName: 'Blocked Carrier LLC' })).status).toBe(402);
      expect((await owner2.agent.post(`/api/partner/documents/${other.document.id}/sign`).send({ name: 'Lane Owner', agree: true })).status).toBe(200);
    } finally { await setSetting('app.trialDays', ''); invalidatePlans(); }
  });
});
