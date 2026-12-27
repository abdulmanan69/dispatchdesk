// Fictional data for the dispatchC help articles (Invoices, factoring, logo, Reports, Post trucks, Rate calculator).
// Works ONLY on the batch demo copy b07 and can be run again at any time.
//   node tools/help-shots/articles/_dispatchC-prep.mjs <path to demo/b07/demo.db>
// The demo workspaces were seeded around 2026-11-15, so "this month", "past due" and "in the last 12 hours" are empty
// on a later day. This script moves the dates of two workspaces forward to today and puts back what the capture
// scripts change:
//   maya.14  loads and invoices moved so the newest delivery was yesterday; Red River Transport factors with the
//            fictional Cumberland Trail Factoring; invoice #1200 is submitted with an advance; PLG-2363 has no payments
//   maya.03  loads moved so the newest delivery was two days ago; one truck post from yesterday (sent, one replied) and
//            one from three hours ago (queued, dated a month ahead so nothing tries to send it)
// No email is sent and no outside service is asked.
import { createRequire } from 'node:module';

const db = process.argv[2];
if (!db || !/b07[\\/]demo\.db$/.test(db)) { console.error('Only the b07 demo copy may be changed'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const { Prisma } = createRequire('D:/dispatch/server/package.json')('@prisma/client');

const DAY = 86400000, H = 3600000;
const now = Date.now();
const dayNo = (d) => Math.floor(new Date(d).getTime() / DAY);
const dateFields = (model) => Prisma.dmmf.datamodel.models.find((m) => m.name === model).fields.filter((f) => f.type === 'DateTime' && f.name !== 'updatedAt').map((f) => f.name);
/** Moves every date of the rows forward by `days`. */
async function shift(model, where, days) {
  if (!days) return 0;
  const key = model[0].toLowerCase() + model.slice(1);
  const fields = dateFields(model);
  const rows = await prisma[key].findMany({ where, select: Object.fromEntries([['id', true], ...fields.map((f) => [f, true])]) });
  for (const r of rows) {
    const data = {};
    for (const f of fields) if (r[f]) data[f] = new Date(r[f].getTime() + days * DAY);
    if (Object.keys(data).length) await prisma[key].update({ where: { id: r.id }, data });
  }
  return rows.length;
}
const user = (n) => prisma.user.findUniqueOrThrow({ where: { email: `maya.${n}@northline-dispatch.test` } });
const plusDays = (iso, days) => (iso ? new Date(new Date(iso).getTime() + days * DAY).toISOString() : iso);
const plusDay = (ymd, days) => (ymd ? new Date(new Date(`${ymd}T12:00:00Z`).getTime() + days * DAY).toISOString().slice(0, 10) : ymd);

// --- maya.14 -----------------------------------------------------------------------------------------------------------
{
  const me = await user('14');
  const ref = await prisma.load.findFirstOrThrow({ where: { ownerId: me.id, referenceNumber: 'LSF-4172' } });
  const days = dayNo(now) - 1 - dayNo(ref.deliveryDate);
  const n = await shift('Load', { ownerId: me.id }, days);
  await shift('Invoice', { ownerId: me.id }, days);
  await shift('Document', { ownerId: me.id }, days);
  for (const inv of await prisma.invoice.findMany({ where: { ownerId: me.id }, select: { id: true, lines: true } })) {
    if (!days) break;
    let v; try { v = JSON.parse(inv.lines); } catch { continue; }
    if (!v?.meta) continue;
    const m = v.meta;
    m.pickupDate = plusDay(m.pickupDate, days); m.deliveryDate = plusDay(m.deliveryDate, days);
    if (Array.isArray(m.payments)) m.payments = m.payments.map((p) => ({ ...p, at: plusDays(p.at, days) }));
    if (m.factoring?.submittedAt) m.factoring.submittedAt = plusDays(m.factoring.submittedAt, days);
    await prisma.invoice.update({ where: { id: inv.id }, data: { lines: JSON.stringify(v) } });
  }

  // Red River Transport factors with Cumberland Trail Factoring.
  const NAME = 'Cumberland Trail Factoring';
  const fields = { name: NAME, submitEmail: 'invoices@cumberlandtrailfactoring.test', remitTo: 'PO Box 4410\nNashville, TN 37203', phone: '(615) 555-0142' };
  const old = await prisma.factoringCompany.findFirst({ where: { ownerId: me.id, name: NAME } });
  const company = old ? await prisma.factoringCompany.update({ where: { id: old.id }, data: fields }) : await prisma.factoringCompany.create({ data: { ownerId: me.id, ...fields } });
  const red = await prisma.carrier.findFirstOrThrow({ where: { ownerId: me.id, companyName: { startsWith: 'RED RIVER' } } });
  await prisma.customer.updateMany({ where: { ownerId: me.id, carrierId: red.id }, data: { factoringCompanyId: company.id, factoringClientNo: 'RR-2041', factoringAdvancePct: 95, factoringFeePct: 3, factoringRecourse: false } });

  const remit = `${company.name}\n${company.remitTo}`; // what the app fills in on a new invoice
  const invoiceOf = async (reference) => {
    const load = await prisma.load.findFirstOrThrow({ where: { ownerId: me.id, referenceNumber: reference } });
    return prisma.invoice.findFirstOrThrow({ where: { ownerId: me.id, loadId: load.id, kind: 'freight', status: { not: 'void' } } });
  };
  const setMeta = async (inv, change, data = {}) => {
    const v = JSON.parse(inv.lines);
    v.meta = change(v.meta || {});
    await prisma.invoice.update({ where: { id: inv.id }, data: { lines: JSON.stringify(v), ...data } });
  };
  // The draft and the open invoice without paperwork: remit-to of the factoring company, nothing submitted yet.
  for (const r of ['LSF-4172', 'LSF-4149']) {
    const inv = await invoiceOf(r);
    await setMeta(inv, (m) => { const { factoring, ...rest } = m; return { ...rest, remitTo: remit, payments: [] }; }, { paidCents: 0, paidAt: null, status: r === 'LSF-4172' ? 'draft' : 'sent' });
  }
  // Invoice #1200: issued and submitted ten days ago, advance paid the day after.
  {
    const inv = await invoiceOf('LSF-4115');
    const issuedAt = new Date((dayNo(now) - 10) * DAY + 21 * H);
    const advance = Math.round(inv.amountCents * 0.95);
    await setMeta(inv, (m) => ({
      ...m, remitTo: remit,
      factoring: { companyId: company.id, name: company.name, submittedAt: issuedAt.toISOString(), toEmail: company.submitEmail, emailId: null },
      payments: [{ amountCents: advance, at: new Date(issuedAt.getTime() + DAY).toISOString(), method: 'ACH', reference: 'CTF-88214', by: me.name, kind: 'advance' }],
    }), { status: 'partial', paidCents: advance, paidAt: null, issuedAt, sentAt: issuedAt, dueAt: new Date(issuedAt.getTime() + 30 * DAY) });
  }
  // The invoice the Invoices article records a payment on: back to sent, no payments.
  {
    const inv = await invoiceOf('PLG-2363');
    await setMeta(inv, (m) => ({ ...m, payments: [] }), { status: 'sent', paidCents: 0, paidAt: null });
  }
  console.log(`maya.14: ${n} loads moved ${days} day(s); factoring set for ${red.companyName}`);
}

// --- maya.03 -----------------------------------------------------------------------------------------------------------
{
  const me = await user('03');
  const ref = await prisma.load.findFirstOrThrow({ where: { ownerId: me.id, referenceNumber: 'NL-5200' } });
  const days = dayNo(now) - 2 - dayNo(ref.deliveryDate);
  const n = await shift('Load', { ownerId: me.id }, days);
  if (days) {
    for (const c of await prisma.carrier.findMany({ where: { ownerId: me.id }, select: { id: true, locationUpdatedAt: true, availableAt: true } })) {
      const data = {};
      if (c.locationUpdatedAt) data.locationUpdatedAt = new Date(c.locationUpdatedAt.getTime() + days * DAY);
      if (c.availableAt) data.availableAt = new Date(c.availableAt.getTime() + days * DAY);
      if (Object.keys(data).length) await prisma.carrier.update({ where: { id: c.id }, data });
    }
  }
  // Truck posts. The seeded post (three brokers) is from yesterday: all sent, Lone Star replied.
  const NEW = 'helpC-post-queued';
  const mine = await prisma.activity.findMany({ where: { userId: me.id, type: 'truck_post' } });
  const meta = (a) => { try { return JSON.parse(a.metadata || '{}'); } catch { return {}; } };
  for (const a of mine.filter((x) => meta(x).postId === NEW)) {
    if (meta(a).emailId) await prisma.email.deleteMany({ where: { id: meta(a).emailId, userId: me.id } });
    await prisma.activity.delete({ where: { id: a.id } });
  }
  const seeded = mine.filter((x) => meta(x).postId !== NEW);
  const yesterday = new Date(now - 26 * H);
  let lone = null;
  for (const a of seeded) {
    const m = meta(a);
    await prisma.activity.update({ where: { id: a.id }, data: { createdAt: yesterday } });
    if (!m.emailId) continue;
    const isLone = /^Lone Star/.test(m.brokerName || '');
    await prisma.email.updateMany({ where: { id: m.emailId, userId: me.id }, data: { status: 'sent', createdAt: yesterday, scheduledAt: yesterday, sentAt: new Date(yesterday.getTime() + 4 * 60000), repliedAt: isLone ? new Date(yesterday.getTime() + 3 * H) : null, bouncedAt: null, error: null } });
    if (isLone) lone = { a, m };
  }
  if (lone) {
    const first = await prisma.email.findFirstOrThrow({ where: { id: lone.m.emailId } });
    const at = new Date(now - 3 * H);
    const email = await prisma.email.create({ data: {
      userId: me.id, carrierId: first.carrierId, brokerId: first.brokerId, emailAccountId: first.emailAccountId, toEmail: first.toEmail,
      subject: first.subject, body: first.body, status: 'scheduled', scheduledAt: new Date(now + 30 * DAY), createdAt: at,
    } });
    await prisma.activity.create({ data: { userId: me.id, carrierId: lone.a.carrierId, teamId: lone.a.teamId, type: 'truck_post', summary: lone.a.summary, metadata: JSON.stringify({ ...lone.m, postId: NEW, emailId: email.id }), createdAt: at } });
  }
  console.log(`maya.03: ${n} loads moved ${days} day(s); ${seeded.length} seeded truck post emails set to sent, ${lone ? 'one queued post added' : 'NO queued post (seeded post not found)'}`);
}
await prisma.$disconnect();
process.exit(0);
