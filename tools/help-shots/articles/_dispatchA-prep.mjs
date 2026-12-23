// Demo copy only: prepares the fictional "Northline Dispatch" workspace maya.11 for the dispatchA Help Center screenshots
// (Today, Brokers, Loads and their smaller guides). Everything here is fictional.
//   node tools/help-shots/articles/_dispatchA-prep.mjs <path to the COPY of the demo database>
// Run it again any time: the one-time part (date shift, brokers, customers, mailbox, negotiations) runs once, and the
// time-of-day part (today's appointments, detention clock, check call, follow-ups) is rewritten from "now" on every run.
// Never point this at server/data/tutorial-demo.db or any real database.
const [db] = process.argv.slice(2);
if (!db || /server[\\/]data[\\/]/.test(db) || !/demo[\\/]b\d\d[\\/]/.test(db)) { console.error('usage: _dispatchA-prep.mjs <copy.db>  (a demo copy only)'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const { computeFlags } = await import('file:///D:/dispatch/server/src/services/brokers/flags.js');
const { zonedTimeToUtc } = await import('file:///D:/dispatch/server/src/lib/timezones.js');

export const EMAIL = 'maya.11@northline-dispatch.test';
const u = await prisma.user.findUniqueOrThrow({ where: { email: EMAIL } });
const H = 3600_000, DAY = 24 * H;
const now = new Date();
const ago = (h) => new Date(now.getTime() - h * H);

// ───── plan: active Pro, so no "trial ended" banner
{
  const plans = await prisma.plan.findMany();
  const pro = plans.find((p) => /pro/i.test(p.key || p.name || '')) || plans[0];
  const data = { status: 'active', planId: pro.id, currentPeriodStart: now, currentPeriodEnd: new Date(now.getTime() + 30 * DAY), trialEndsAt: null, cancelAtPeriodEnd: false };
  const sub = await prisma.subscription.findFirst({ where: { userId: u.id } });
  if (sub) await prisma.subscription.update({ where: { id: sub.id }, data }); else await prisma.subscription.create({ data: { userId: u.id, ...data } });
}

const carriers = Object.fromEntries((await prisma.carrier.findMany({ where: { ownerId: u.id } })).map((c) => [c.companyName.split(' ').slice(0, 2).join(' '), c]));
const C = (k) => { const c = carriers[k]; if (!c) throw new Error('carrier ' + k); return c; };
const brokerBy = async (name) => prisma.broker.findFirstOrThrow({ where: { ownerId: u.id, companyName: name } });

// ───── one-time part
const MARK = 'helpshots.dispatchA.prep';
if (!(await prisma.systemSetting.findUnique({ where: { key: MARK } }))) {
  const SHIFT = 37 * DAY;
  const plus = (d) => (d ? new Date(d.getTime() + SHIFT) : d);
  for (const l of await prisma.load.findMany({ where: { ownerId: u.id } })) {
    await prisma.load.update({ where: { id: l.id }, data: { pickupDate: plus(l.pickupDate), deliveryDate: plus(l.deliveryDate), createdAt: plus(l.createdAt) } });
  }
  for (const i of await prisma.invoice.findMany({ where: { ownerId: u.id } })) {
    await prisma.invoice.update({ where: { id: i.id }, data: { issuedAt: plus(i.issuedAt), dueAt: plus(i.dueAt), sentAt: plus(i.sentAt), paidAt: plus(i.paidAt), createdAt: plus(i.createdAt) } });
  }
  for (const d of await prisma.document.findMany({ where: { ownerId: u.id } })) await prisma.document.update({ where: { id: d.id }, data: { createdAt: plus(d.createdAt) } });
  for (const b of await prisma.broker.findMany({ where: { ownerId: u.id } })) {
    const snap = JSON.parse(b.fmcsaSnapshot);
    const at = new Date(now.getTime() - 2 * DAY).toISOString();
    snap.checkedAt = at; snap.licensingAsOf = at; for (const s of snap.sources || []) s.asOf = at;
    await prisma.broker.update({ where: { id: b.id }, data: { fmcsaSnapshot: JSON.stringify(snap), fmcsaCheckedAt: new Date(at), createdAt: plus(b.createdAt) } });
  }

  // customers with rate rules (the Load check card and the walk-away rate use them)
  const stage = await prisma.pipelineStage.findUniqueOrThrow({ where: { key: 'customer' } });
  const rules = [
    ['RED RIVER', { dispatchFeePercent: 8, minRatePerMile: 2.4, maxDeadheadMiles: 120, maxWeightLbs: 44000, homeBase: 'Shreveport, LA' }],
    ['MAGNOLIA LINE', { dispatchFeePercent: 8, minRatePerMile: 2.3, maxDeadheadMiles: 150, maxWeightLbs: 45000, homeBase: 'Jackson, TN' }],
    ['CEDAR FORK', { dispatchFeePercent: 7, minRatePerMile: 2.5, maxDeadheadMiles: 100, maxWeightLbs: 44000, homeBase: 'Macon, GA' }],
    ['IRON MESA', { dispatchFeePercent: 8, minRatePerMile: 2.6, maxDeadheadMiles: 100, maxWeightLbs: 42000, homeBase: 'Waco, TX' }],
    ['TRI-RIVER CARRIERS', { dispatchFeePercent: 10, minRatePerMile: 2.2, maxDeadheadMiles: 150, maxWeightLbs: 45000, homeBase: 'Tyler, TX' }],
    ['SAWGRASS EXPRESS', { dispatchFeePercent: 8, minRatePerMile: 2.4, maxDeadheadMiles: 120, maxWeightLbs: 44000, homeBase: 'Valdosta, GA' }],
  ];
  for (const [k, r] of rules) {
    const c = C(k);
    await prisma.customer.upsert({ where: { carrierId: c.id }, update: r, create: { carrierId: c.id, ownerId: u.id, status: 'active', signedAt: new Date(now.getTime() - 90 * DAY), ...r } });
    await prisma.carrier.update({ where: { id: c.id }, data: { stageId: stage.id, isFleet: true, equipment: c.equipment || 'dry_van' } });
    if (k !== 'CEDAR FORK') {
      await prisma.document.create({ data: { ownerId: u.id, uploadedById: u.id, carrierId: c.id, type: 'agreement', originalName: 'Dispatch agreement (signed).pdf', storedName: `demo-agreement-${c.id}.pdf`, mimeType: 'application/pdf', sizeBytes: 184_320, source: 'upload', createdAt: new Date(now.getTime() - 88 * DAY) } });
    }
  }

  // three more brokers: one with an FMCSA flag, one never checked (no number), one the team marked do not use
  const lone = await brokerBy('Lone Star Freight Brokerage');
  const base = JSON.parse(lone.fmcsaSnapshot);
  const snapFor = (o) => ({ ...base, ...o, query: { mc: o.mc, dot: o.dot } });
  const gp = snapFor({ mc: '2118834', dot: '5846120', legalName: 'GREAT PLAINS FREIGHT SOLUTIONS LLC', phones: ['4025550176'], email: 'ops@greatplainsfreight.test', address: { street: '9120 Prairie Rail Ave', city: 'OMAHA', state: 'NE', zip: '68127' }, addedAt: new Date(now.getTime() - 96 * DAY).toISOString() });
  await prisma.broker.create({ data: {
    ownerId: u.id, companyName: 'Great Plains Freight Solutions', contactName: 'Nora Whitcomb', email: 'nora@greatplainsfreight.test', phone: '(402) 555-0176', address: '9120 Prairie Rail Ave', city: 'Omaha', state: 'NE', zip: '68127',
    mcNumber: '2118834', dotNumber: '5846120', paymentTerms: 'Net 30', daysToPay: 30, fmcsaSnapshot: JSON.stringify(gp), flags: JSON.stringify(computeFlags(gp, { now })), fmcsaCheckedAt: new Date(gp.checkedAt), createdAt: new Date(now.getTime() - 6 * DAY),
  } });
  await prisma.broker.create({ data: {
    ownerId: u.id, companyName: 'Harborline Transport Brokers', contactName: 'Miles Okafor', email: 'miles@harborlinetb.test', phone: '(912) 555-0158', city: 'Savannah', state: 'GA', paymentTerms: 'Net 45', daysToPay: 45, createdAt: new Date(now.getTime() - 3 * DAY),
  } });
  const dc = snapFor({ mc: '2109967', dot: '5822481', legalName: 'DELTA CROSSROADS LOGISTICS INC', phones: ['9015550129'], email: 'dispatch@deltacrossroads.test', address: { street: '3305 Riverport Commerce Dr', city: 'MEMPHIS', state: 'TN', zip: '38109' }, addedAt: new Date(now.getTime() - 5 * 365 * DAY).toISOString() });
  await prisma.broker.create({ data: {
    ownerId: u.id, companyName: 'Delta Crossroads Logistics', contactName: 'Paula Jennings', email: 'paula@deltacrossroads.test', phone: '(901) 555-0129', address: '3305 Riverport Commerce Dr', city: 'Memphis', state: 'TN', zip: '38109',
    mcNumber: '2109967', dotNumber: '5822481', paymentTerms: 'Net 30', daysToPay: 30, fmcsaSnapshot: JSON.stringify(dc), fmcsaCheckedAt: new Date(dc.checkedAt), createdAt: new Date(now.getTime() - 120 * DAY),
    flags: JSON.stringify([{ code: 'team_do_not_use', level: 'red', message: 'Paid two loads more than 40 days late and stopped answering calls.', source: 'team', by: u.name, byId: u.id, asOf: new Date(now.getTime() - 20 * DAY).toISOString() }]),
  } });

  await prisma.broker.update({ where: { id: lone.id }, data: {
    creditRating: 'A', creditLimitCents: 2_500_000, watch: true,
    notes: '- Carla books most Dallas outbound freight before 10 AM.\n- Send the signed rate con back within the hour.\n- Pays on time. Quick pay is available on request.',
  } });

  // a mailbox, so "Negotiate with AI" can draft (the host does not exist, nothing can go out)
  const box = await prisma.emailAccount.create({ data: { userId: u.id, provider: 'smtp', label: 'Northline Dispatch', fromEmail: 'maya@northline-dispatch.test', fromName: 'Maya Brooks', smtpHost: 'smtp.northline-dispatch.test', smtpPort: 465, status: 'connected', isDefault: true, lastVerifiedAt: now } });
  for (const [h, subject] of [[30, 'Truck available: Dallas, TX on Thursday'], [150, 'Signed rate con: load LSF-3507']]) {
    await prisma.email.create({ data: { userId: u.id, brokerId: lone.id, emailAccountId: box.id, toEmail: lone.email, subject, body: 'Hi Carla,\n\nPlease see below.\n\nMaya', status: 'sent', sentAt: ago(h), createdAt: ago(h) } });
  }

  // new loads the guides use
  const peach = await brokerBy('Peachtree Logistics Group');
  const mk = (d) => prisma.load.create({ data: { ownerId: u.id, pickupTz: 'America/Chicago', deliveryTz: 'America/Chicago', equipment: 'dry_van', freeTimeHours: 2, detentionRateCents: 5000, ...d } });
  await mk({ referenceNumber: 'LSF-3602', brokerId: lone.id, carrierId: C('IRON MESA').id, originCity: 'Dallas', originState: 'TX', destCity: 'Memphis', destState: 'TN', loadedMiles: 452, deadheadMiles: 38, rateCents: 115_000, weightLbs: 39_000, commodity: 'Packaged food', status: 'planned', dispatchFeePercent: 8, mpg: 6.8, fuelPricePerGallon: 3.8, pickupFacility: 'Trinity Foods DC', deliveryFacility: 'Riverport Grocery Warehouse' });
  await mk({ referenceNumber: 'PLG-4502', brokerId: peach.id, carrierId: C('SAWGRASS EXPRESS').id, originCity: 'Savannah', originState: 'GA', destCity: 'Atlanta', destState: 'GA', pickupTz: 'America/New_York', deliveryTz: 'America/New_York', loadedMiles: 248, deadheadMiles: 22, rateCents: 70_000, weightLbs: 41_500, commodity: 'Paper rolls', status: 'booked', dispatchFeePercent: 8, pickupFacility: 'Port Terminal Gate 4', deliveryFacility: 'Fulton Paper Supply' });

  // negotiations (fictional thread in the shape services/negotiation writes)
  const neg = async ({ lane, status, offer, target, floor, last, agreed, rounds, history, next, emails, hoursAgo, carrierId }) => {
    const n = await prisma.negotiation.create({ data: { ownerId: u.id, brokerId: lone.id, carrierId, emailAccountId: box.id, toEmail: lone.email, status, mode: 'approve', lane: JSON.stringify(lane), offerCents: offer, targetCents: target, floorCents: floor, lastCounterCents: last, agreedCents: agreed ?? null, rounds, maxRounds: 3, history: '[]', createdAt: ago(hoursAgo + 5), updatedAt: ago(hoursAgo) } });
    const ids = [];
    for (const e of emails) ids.push((await prisma.email.create({ data: { userId: u.id, brokerId: lone.id, emailAccountId: box.id, negotiationId: n.id, aiGenerated: true, toEmail: lone.email, subject: e.subject, body: e.body, status: e.status, sentAt: e.status === 'sent' ? ago(e.h) : null, createdAt: ago(e.h) } })).id);
    const h = history(ids).map(([hh, entry]) => ({ at: ago(hh).toISOString(), ...entry }));
    const na = next ? JSON.stringify({ ...next(ids), createdAt: ago(hoursAgo).toISOString() }) : null;
    await prisma.$executeRaw`UPDATE Negotiation SET history = ${JSON.stringify(h)}, nextAction = ${na} WHERE id = ${n.id}`;
  };
  const s1 = 'Dallas, TX to Little Rock, AR load (ref LSF-3618)';
  await neg({
    lane: { originCity: 'Dallas', originState: 'TX', destCity: 'Little Rock', destState: 'AR', pickupDate: new Date(now.getTime() + 2 * DAY).toISOString().slice(0, 10), equipment: 'dry_van', miles: 320, reference: 'LSF-3618' },
    status: 'needs_review', offer: 77_500, target: 90_000, floor: 80_000, last: 90_000, rounds: 1, hoursAgo: 1, carrierId: C('RED RIVER').id,
    emails: [
      { h: 5, status: 'sent', subject: s1, body: 'Hi Carla,\n\nThanks for sending the Dallas, TX to Little Rock, AR load (ref LSF-3618). We have a dry van in Dallas that fits it. We can haul it for $900 all in. Can you do $900?\n\nThanks' },
      { h: 1, status: 'review', subject: `Re: ${s1}`, body: 'Hi Carla,\n\nThanks for getting back to us on the Dallas, TX to Little Rock, AR load (ref LSF-3618). We can meet you part of the way at $825 all in. Let me know if that works and we will get it booked.\n\nThanks' },
    ],
    history: (e) => [
      [5.1, { from: 'dispatcher', kind: 'start', cents: 75_000, text: 'Offer $750, target $900, walk-away $800. Every email waits for approval.' }],
      [5.1, { from: 'ai', kind: 'proposal', action: 'counter', cents: 90_000, emailId: e[0] }],
      [5, { from: 'dispatcher', kind: 'sent', action: 'counter', cents: 90_000, emailId: e[0], subject: s1 }],
      [1, { from: 'broker', kind: 'reply', source: 'paste', text: 'Maya, $900 is too rich for this one. Best I can do is $775 if your driver can load before noon.', intent: 'counter', cents: 77_500, summary: 'The broker countered at $775 and asks for a pickup before noon.' }],
      [1, { from: 'ai', kind: 'proposal', action: 'counter', cents: 82_500, emailId: e[1] }],
    ],
    next: (e) => ({ kind: 'counter', cents: 82_500, subject: `Re: ${s1}`, body: 'Hi Carla,\n\nThanks for getting back to us on the Dallas, TX to Little Rock, AR load (ref LSF-3618). We can meet you part of the way at $825 all in. Let me know if that works and we will get it booked.\n\nThanks', aiWritten: true, reason: 'Their offer is below your walk-away', emailId: e[1] }),
  });
  const s2 = 'Houston, TX to Dallas, TX load (ref LSF-3396)';
  await neg({
    lane: { originCity: 'Houston', originState: 'TX', destCity: 'Dallas', destState: 'TX', equipment: 'dry_van', miles: 239, reference: 'LSF-3396' },
    status: 'agreed', offer: 67_500, target: 70_000, floor: 60_000, last: 70_000, agreed: 67_500, rounds: 1, hoursAgo: 37 * 24 - 60, carrierId: C('BLUEBONNET FREIGHTWAYS').id,
    emails: [{ h: 37 * 24 - 56, status: 'sent', subject: s2, body: 'Hi Carla,\n\nThanks for sending the Houston, TX to Dallas, TX load (ref LSF-3396). We can haul it for $700 all in. Can you do $700?\n\nThanks' }],
    history: (e) => [
      [37 * 24 - 55, { from: 'dispatcher', kind: 'start', cents: 62_500, text: 'Offer $625, target $700, walk-away $600. Every email waits for approval.' }],
      [37 * 24 - 56, { from: 'dispatcher', kind: 'sent', action: 'counter', cents: 70_000, emailId: e[0], subject: s2 }],
      [37 * 24 - 60, { from: 'broker', kind: 'reply', source: 'paste', text: 'I can do $675 and that is my ceiling.', intent: 'counter', cents: 67_500 }],
      [37 * 24 - 60, { from: 'dispatcher', kind: 'agreed', cents: 67_500 }],
    ],
  });

  await prisma.systemSetting.create({ data: { key: MARK, value: now.toISOString(), secret: false } });
  console.log('one-time part done');
}

// ───── time-of-day part (rewritten on every run)
const tz = 'America/Chicago';
const parts = (d) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
/** A Central wall-clock time `days` from today. */
const at = (days, hh, mm = 0) => { const p = parts(new Date(now.getTime() + days * DAY)); return zonedTimeToUtc(tz, p.year, p.month, p.day, hh, mm, 0); };
const noon = (days) => at(days, 12);
/** The top of the current hour plus n hours (and m minutes). */
const hr = (n, m = 0) => new Date(Math.floor(now.getTime() / H) * H + n * H + m * 60_000);
const load = (ref) => prisma.load.findFirstOrThrow({ where: { ownerId: u.id, referenceNumber: ref } });
const setLoad = async (ref, data, events = []) => {
  const l = await load(ref);
  await prisma.loadEvent.deleteMany({ where: { loadId: l.id } });
  await prisma.loadShare.deleteMany({ where: { loadId: l.id } });
  await prisma.load.update({ where: { id: l.id }, data });
  for (const e of events) await prisma.loadEvent.create({ data: { loadId: l.id, ownerId: u.id, source: 'dispatcher', ...e } });
  return l;
};
const truck = (k, data) => prisma.carrier.update({ where: { id: C(k).id }, data: { isFleet: true, locationSource: 'manual', locationUpdatedAt: ago(5), ...data } });

// the load booked from the Rate calculator film has no reference: give it one
const noRef = await prisma.load.findFirst({ where: { ownerId: u.id, referenceNumber: null, originCity: 'Dallas', destCity: 'Nashville' } });
if (noRef) await prisma.load.update({ where: { id: noRef.id }, data: { referenceNumber: 'LSF-3581' } });

// in transit, delivers in a few hours, last check call 5 hours ago
await setLoad('LSF-2290', {
  status: 'in_transit', pickupDate: hr(-8), deliveryDate: hr(2), pickupWindowStart: hr(-8), pickupWindowEnd: hr(-6), deliveryWindowStart: hr(2), deliveryWindowEnd: hr(4),
  pickupTz: tz, deliveryTz: tz, pickupFacility: 'Brazos Valley Mills', deliveryFacility: 'Port City Distribution', lastCheckCallAt: ago(5), detentionRateCents: 5000, detentionHours: 0, tonuCents: 0,
}, [
  { type: 'arrived_pickup', at: hr(-8, -20), source: 'driver_link' },
  { type: 'loaded', at: hr(-7, 10), source: 'driver_link' },
  { type: 'departed_pickup', at: hr(-7, 20), source: 'driver_link' },
  { type: 'status', at: hr(-7, 20), source: 'system', note: 'Status changed from booked to in transit' },
  { type: 'check_call', at: ago(5), note: 'Loaded and rolling on I-45. No issues.' },
]);
await truck('RED RIVER', { truckStatus: 'loaded', locationCity: 'Buffalo', locationState: 'TX', locationLat: 31.4635, locationLng: -96.058, availableAt: null });

// booked, picks up tomorrow morning
await setLoad('BCP-1187', { status: 'booked', pickupDate: noon(1), deliveryDate: noon(1), pickupWindowStart: at(1, 8), pickupWindowEnd: at(1, 10), deliveryWindowStart: at(1, 16), deliveryWindowEnd: at(1, 18), pickupTz: tz, deliveryTz: tz, pickupFacility: 'Capitol Plastics Plant 2', deliveryFacility: 'Ship Channel Storage', detentionRateCents: 5000, detentionHours: 0, tonuCents: 0 });
await truck('MAGNOLIA LINE', { truckStatus: 'available', locationCity: 'Baton Rouge', locationState: 'LA', locationLat: 30.4515, locationLng: -91.1871, availableAt: null });

// at the pickup dock since about 3 hours: free time (2 h) is over, detention is running
const arrived = new Date(Math.floor((now.getTime() - 3 * H) / H) * H);
await setLoad('PLG-4471', {
  status: 'booked', pickupDate: noon(0), deliveryDate: noon(0), pickupWindowStart: arrived, pickupWindowEnd: new Date(arrived.getTime() + 12 * H), deliveryWindowStart: hr(8), deliveryWindowEnd: hr(12),
  pickupTz: 'America/New_York', deliveryTz: 'America/New_York', pickupFacility: 'Chattahoochee Bottling', deliveryFacility: 'Queen City Beverage DC', freeTimeHours: 2, detentionRateCents: 5000, detentionHours: 0, tonuCents: 0,
}, [{ type: 'arrived_pickup', at: new Date(arrived.getTime() - 12 * 60_000), source: 'driver_link' }]);
await truck('CEDAR FORK', { truckStatus: 'available', locationCity: 'Atlanta', locationState: 'GA', locationLat: 33.749, locationLng: -84.388, availableAt: null });

// booked with no truck yet, picks up tomorrow
await setLoad('LSF-3581', { status: 'booked', carrierId: null, pickupDate: noon(1), deliveryDate: noon(2), pickupWindowStart: at(1, 10), pickupWindowEnd: at(1, 12), deliveryWindowStart: at(2, 8), deliveryWindowEnd: at(2, 12), pickupTz: tz, deliveryTz: tz, pickupFacility: 'Trinity Foods DC', deliveryFacility: 'Cumberland Wholesale', tonuCents: 0 });

// planned load used by the AI negotiation guide, and the booked load the TONU guide cancels
await setLoad('LSF-3602', { status: 'planned', pickupDate: noon(2), deliveryDate: noon(3), pickupWindowStart: at(2, 9), pickupWindowEnd: at(2, 13), deliveryWindowStart: at(3, 7), deliveryWindowEnd: at(3, 11), tonuCents: 0 });
await truck('IRON MESA', { truckStatus: 'available', locationCity: 'Waco', locationState: 'TX', locationLat: 31.5493, locationLng: -97.1467, availableAt: null });
await setLoad('PLG-4502', { status: 'booked', pickupDate: noon(0), deliveryDate: noon(0), pickupWindowStart: hr(3), pickupWindowEnd: hr(5), deliveryWindowStart: hr(9), deliveryWindowEnd: hr(12), tonuCents: 0, detentionHours: 0 });
await truck('SAWGRASS EXPRESS', { truckStatus: 'available', locationCity: 'Savannah', locationState: 'GA', locationLat: 32.0809, locationLng: -81.0912, availableAt: null });

// an empty truck with nothing planned
await truck('TRI-RIVER CARRIERS', { truckStatus: 'available', locationCity: 'Amarillo', locationState: 'TX', locationLat: 35.222, locationLng: -101.8313, availableAt: ago(5) });

// one delivered load without its POD, one overdue invoice
const bcp = await load('BCP-3248');
await prisma.document.deleteMany({ where: { loadId: bcp.id, type: 'pod' } });
await prisma.load.update({ where: { id: bcp.id }, data: { deliveryDate: noon(-3), pickupDate: noon(-4) } });
const inv = await prisma.invoice.findFirst({ where: { ownerId: u.id, number: 1017 } });
if (inv) await prisma.invoice.update({ where: { id: inv.id }, data: { issuedAt: noon(-18), sentAt: noon(-18), dueAt: noon(-3) } });

// follow-ups due today and one overdue; a certificate of insurance about to expire
await prisma.followUp.deleteMany({ where: { userId: u.id } });
await prisma.followUp.create({ data: { userId: u.id, carrierId: C('STONE CREEK').id, type: 'task', title: 'Send the rate sheet to Stone Creek', dueAt: at(-1, 16), status: 'pending' } });
await prisma.followUp.create({ data: { userId: u.id, carrierId: C('HIGH PLAINS').id, type: 'call', dueAt: hr(2), status: 'pending' } });
await prisma.document.deleteMany({ where: { ownerId: u.id, type: 'coi', storedName: { startsWith: 'demo-coi-' } } });
await prisma.document.create({ data: { ownerId: u.id, uploadedById: u.id, carrierId: C('MAGNOLIA LINE').id, type: 'coi', originalName: 'Magnolia Line COI 2026.pdf', storedName: `demo-coi-${C('MAGNOLIA LINE').id}.pdf`, mimeType: 'application/pdf', sizeBytes: 212_480, source: 'upload', expiresAt: noon(5), createdAt: ago(24 * 200) } });

// Documents uploaded by the load documents capture script (load LSF-3581 starts with none).
{
  const l = await prisma.load.findFirst({ where: { ownerId: u.id, referenceNumber: 'LSF-3581' }, select: { id: true } });
  if (l) await prisma.document.deleteMany({ where: { loadId: l.id } });
}
// Templates and dedicated lanes made by the capture scripts, and the planned loads they created (so re-runs start clean).
{
  const made = await prisma.load.findMany({ where: { ownerId: u.id, templateId: { not: null } }, select: { id: true } });
  for (const l of made) { await prisma.loadEvent?.deleteMany({ where: { loadId: l.id } }).catch(() => {}); await prisma.load.delete({ where: { id: l.id } }).catch((e) => console.log('load not removed', e.code)); }
  await prisma.loadTemplate.deleteMany({ where: { ownerId: u.id } });
}
console.log('time-of-day part done at', now.toISOString());
process.exit(0);
