// Demo COPY only (Help Center batch salesA): resets the fictional Northline Dispatch workspace to a rich, known state for the Sales help screenshots.
//   node tools/help-shots/articles/_salesA-prep.mjs <copy.db> [scripts]   (scripts = also add the seven starter call scripts)
// Never point this at server/data/tutorial-demo.db or any real database.
const [db, ...flags] = process.argv.slice(2);
if (!db || /server[\\/]data[\\/]/.test(db) || !/scratchpad/.test(db)) { console.error('usage: _salesA-prep.mjs <copy.db in the scratchpad> [scripts]'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const day = 864e5;
const now = new Date();
// The screens need a weekday inside calling hours. The demo server uses the real clock, so the prep moves the
// demo user and every demo carrier to a whole-hour zone where it is about 10 AM now (the browser uses the same zone).
// On a Saturday or Sunday the prep still runs and prints WEEKEND: _salesA.mjs then shows the calling-hours texts as on a weekday (see there).
let WEEKEND = false;
const OFF = (() => { let o = 10 - now.getUTCHours(); if (o < -12) o += 24; const wd = new Date(now.getTime() + o * 3600e3).getUTCDay(); WEEKEND = wd === 0 || wd === 6; return o; })();
const zn = (o) => (o === 0 ? 'Etc/GMT' : `Etc/GMT${o > 0 ? '-' : '+'}${Math.abs(o)}`);
// ZONE stands in for Central time, ZONE_E (one hour ahead) for Eastern time.
const ZONE = zn(OFF), ZONE_E = zn(OFF + 1);
const c0 = new Date(now.getTime() + OFF * 3600e3);
const chi = (off, h, m = 0) => new Date(Date.UTC(c0.getUTCFullYear(), c0.getUTCMonth(), c0.getUTCDate() + off, h - OFF, m));
const half = 30 * 60e3;
const base = new Date(Math.ceil((now.getTime() + 20 * 60e3) / half) * half);
/** Later today: n = 1 is the next half hour that is at least 20 minutes away, then one hour apart; never past 11:30 PM. */
const later = (n) => new Date(Math.min(base.getTime() + (n - 1) * 3600e3, chi(0, 23, 30).getTime()));
const soon = (min) => new Date(now.getTime() + min * 60e3);
console.log('ZONE ' + ZONE + ' EAST ' + ZONE_E + (WEEKEND ? ' WEEKEND' : ' WEEKDAY') + ' local now ' + c0.toISOString().slice(0, 16));
const u = await prisma.user.findUniqueOrThrow({ where: { email: 'maya@northline-dispatch.test' } });
await prisma.user.update({ where: { id: u.id }, data: { timezone: ZONE } });
const stages = Object.fromEntries((await prisma.pipelineStage.findMany()).map((s) => [s.key, s.id]));

const NEW = [
  ['DELTA PINE HAULERS LLC', 'HATTIESBURG', 'MS', 'America/Chicago', '(601) 555-0152', 'carla@deltapinefreight.test', 'Carla Jennings', 2, 'reefer'],
  ['GULF BREEZE TRANSPORT LLC', 'MOBILE', 'AL', 'America/Chicago', '(251) 555-0155', 'andre@gulfbreezefreight.test', 'Andre Thibodeaux', 3, 'dry_van'],
  ['OZARK TRAIL FREIGHT LLC', 'SPRINGDALE', 'AR', 'America/Chicago', '(479) 555-0158', 'wes@ozarkfreight.test', 'Wes Harlan', 1, 'flatbed'],
  ['PRAIRIE WIND LOGISTICS LLC', 'ENID', 'OK', 'America/Chicago', '(580) 555-0161', 'nadia@prairiefreight.test', 'Nadia Okafor', 2, 'reefer'],
  ['BAYOU STATE CARRIERS LLC', 'LAFAYETTE', 'LA', 'America/Chicago', '(337) 555-0164', 'remy@bayoufreight.test', 'Remy Landry', 4, 'reefer'],
  ['CUMBERLAND GAP TRUCKING', 'LONDON', 'KY', 'America/New_York', '(606) 555-0167', 'sheila@cumberlandfreight.test', 'Sheila Baker', 1, 'reefer'],
  ['BLUE HERON TRANSPORT LLC', 'OCALA', 'FL', 'America/New_York', '(352) 555-0170', 'gus@blueheronfreight.test', 'Gus Whitfield', 1, 'dry_van'],
];
for (const [i, [companyName, city, state, timezone, phone, email, contact, fleetSize, equipment]] of NEW.entries()) {
  const dotNumber = String(5812040 + (14 + i) * 3917), mcNumber = String(2104310 + (14 + i) * 211);
  const ex = await prisma.carrier.findFirst({ where: { ownerId: u.id, dotNumber } });
  if (!ex) await prisma.carrier.create({ data: {
    ownerId: u.id, stageId: stages.lead, companyName, dotNumber, mcNumber, phone, email, city, state, timezone, fleetSize, drivers: fleetSize, equipment,
    authorityStatus: 'active', operatingStatus: 'AUTHORIZED FOR Property', classification: 'Authorized for hire', carrierOperation: 'Interstate', source: 'lead_generator',
    priority: 1, leadScore: 60 + i * 4, leadTier: 'B', authorityDate: new Date(now.getTime() - (50 + i * 9) * day), createdAt: new Date(now.getTime() - (9 - i) * day),
    contacts: { create: { name: contact, phone, email, isPrimary: true } },
  } });
}
const all = await prisma.carrier.findMany({ where: { ownerId: u.id } });
const C = (name) => { const c = all.find((x) => x.companyName.startsWith(name)); if (!c) throw new Error('no carrier ' + name); return c; };
const ids = all.map((c) => c.id);

// Clean slate for everything the Sales screens show.
await prisma.email.deleteMany({ where: { userId: u.id, OR: [{ enrollmentId: { not: null } }, { status: 'review' }] } });
await prisma.sequenceEnrollment.deleteMany({ where: { carrierId: { in: ids } } });
await prisma.callAttempt.deleteMany({ where: { userId: u.id } });
await prisma.call.deleteMany({ where: { userId: u.id } });
await prisma.followUp.deleteMany({ where: { userId: u.id } });
await prisma.carrierNote.deleteMany({ where: { authorId: u.id } });
await prisma.carrierTag.deleteMany({ where: { carrierId: { in: ids } } });
await prisma.tag.deleteMany({ where: { ownerId: u.id } });
await prisma.callScript.deleteMany({ where: { ownerId: u.id } });
// Activity rows left by earlier capture runs (this batch started on 2026-12-22 UTC).
await prisma.activity.deleteMany({ where: { userId: u.id, createdAt: { gte: new Date('2026-12-22T12:00:00Z') } } });
await prisma.notification.deleteMany({ where: { userId: u.id } }).catch(() => {});
await prisma.prospectList.deleteMany({ where: { ownerId: u.id, name: { notIn: ['Southeast new authorities'] } } });
await prisma.callSettings.upsert({ where: { userId: u.id }, update: { provider: 'google_voice', autoOpenLog: true, autoAdvance: true, enforceCallingHours: true, autoLogUnanswered: true }, create: { userId: u.id, provider: 'google_voice' } });
await prisma.carrier.updateMany({ where: { id: { in: ids } }, data: { doNotCall: false, doNotEmail: false, lastContactedAt: null, nextFollowUpAt: null, timezone: ZONE } });
await prisma.carrier.updateMany({ where: { id: { in: ids }, state: { in: ['GA', 'KY', 'FL', 'NC', 'SC', 'VA', 'OH', 'PA', 'NY', 'MI', 'IN'] } }, data: { timezone: ZONE_E } });

// Pipeline stages and priority.
const STAGE = {
  lead: [['SAWGRASS', 2], ['LONE OAK', 1], ['DELTA PINE', 1]],
  prospecting: [['STONE CREEK', 0], ['HIGH PLAINS', 1]],
  sequence: [['PECAN HOLLOW', 2], ['COPPER GATE', 1], ['TRI-RIVER', 1], ['SUMMIT VIEW', 0], ['OZARK TRAIL', 0], ['GULF BREEZE', 0], ['PRAIRIE WIND', 1], ['BAYOU STATE', 0], ['CUMBERLAND GAP', 0]],
  opportunity: [['BLUEBONNET', 1]],
  trial: [['RIVERBEND', 1]],
  archived: [['BLUE HERON', 0]],
};
let k = 0;
for (const [key, list] of Object.entries(STAGE)) for (const [name, priority] of list) {
  await prisma.carrier.update({ where: { id: C(name).id }, data: { stageId: stages[key], priority, stageChangedAt: new Date(now.getTime() - (1 + (k++ % 6)) * day) } });
}
await prisma.carrier.update({ where: { id: C('RIVERBEND').id }, data: { equipment: 'reefer' } });
await prisma.opportunity.deleteMany({ where: { carrierId: { in: [C('BLUEBONNET').id, C('RIVERBEND').id] } } });
await prisma.opportunity.create({ data: { carrierId: C('BLUEBONNET').id, ownerId: u.id, status: 'open', estimatedValueCents: 240000, probability: 40, dispatchFeePercent: 8 } });
await prisma.opportunity.create({ data: { carrierId: C('RIVERBEND').id, ownerId: u.id, status: 'trial', estimatedValueCents: 180000, probability: 60, dispatchFeePercent: 8, trialStartedAt: new Date(now.getTime() - 5 * day) } });
await prisma.opportunity.updateMany({ where: { carrierId: C('RED RIVER').id }, data: { estimatedValueCents: 320000 } });

// Tags.
const TAGS = { Reefer: ['#0ea5e9', ['RIVERBEND', 'PRAIRIE WIND', 'BAYOU STATE', 'DELTA PINE', 'CUMBERLAND GAP']], 'Owner-operator': ['#f59e0b', ['PECAN HOLLOW', 'SAWGRASS', 'LONE OAK', 'OZARK TRAIL']], 'New authority': ['#10b981', ['TRI-RIVER', 'SAWGRASS', 'RED RIVER', 'GULF BREEZE']], 'Not interested': ['#9ca3af', ['BLUE HERON']] };
for (const [name, [color, list]] of Object.entries(TAGS)) {
  const t = await prisma.tag.create({ data: { ownerId: u.id, name, color } });
  for (const n of list) await prisma.carrierTag.create({ data: { carrierId: C(n).id, tagId: t.id } });
}

// Sequences.
const seq1 = await prisma.emailSequence.findFirstOrThrow({ where: { ownerId: u.id, name: 'New authority outreach' } });
await prisma.emailSequence.deleteMany({ where: { ownerId: u.id, id: { not: seq1.id } } });
const seq2 = await prisma.emailSequence.create({ data: {
  ownerId: u.id, name: 'Reefer carriers: AI follow-up', description: 'Call first, then two emails the AI writes for each carrier.', active: true,
  respectBusinessHours: true, windowStartHour: 9, windowEndHour: 17, skipWeekends: true, maxEmailsPerDay: 40, createdAt: new Date(now.getTime() - 8 * day),
  steps: { create: [
    { order: 0, dayOffset: 0, type: 'call', instructions: 'Intro call: ask about reefer lanes and how they find loads today.' },
    { order: 1, dayOffset: 1, type: 'email', aiMode: 'review', aiBrief: 'Introduce Northline Dispatch to a small reefer carrier. We find the loads, negotiate with brokers and handle the paperwork. Friendly and short. Ask for a 10 minute call this week.' },
    { order: 2, dayOffset: 2, type: 'task', instructions: 'Run a Carrier check on their authority and insurance before the next call.' },
    { order: 3, dayOffset: 4, type: 'email', aiMode: 'auto', aiBrief: 'Short follow-up to my first email. Offer to send two sample reefer loads out of their area. Keep it to a few lines.', subject: 'Following up, {{company}}', body: 'Hi {{first_name}},\n\nI wanted to follow up on my note from earlier this week. If it helps, I can send two sample reefer loads out of your area.\n\nBest,\n{{sender_name}}' },
    { order: 4, dayOffset: 6, type: 'call', instructions: 'Last call: ask if they want to try one week.' },
  ] },
}, include: { steps: true } });
const E = (seq, name, data) => prisma.sequenceEnrollment.create({ data: { sequenceId: seq.id, carrierId: C(name).id, userId: u.id, ...data } });
const ago = (d) => new Date(now.getTime() - d * day);
await E(seq1, 'PECAN HOLLOW', { currentStep: 3, nextStepAt: chi(-1, 16, 0), startedAt: ago(7) });
await E(seq1, 'COPPER GATE', { currentStep: 0, nextStepAt: soon(20), startedAt: ago(0.2) });
await E(seq1, 'TRI-RIVER', { currentStep: 2, nextStepAt: soon(25), startedAt: ago(3) });
await E(seq1, 'OZARK TRAIL', { currentStep: 1, nextStepAt: soon(30), startedAt: ago(1) });
await E(seq1, 'SUMMIT VIEW', { currentStep: 3, nextStepAt: chi(5, 9, 0), startedAt: ago(1.2) });
await E(seq1, 'RED RIVER', { status: 'completed', currentStep: 4, nextStepAt: null, startedAt: ago(30), completedAt: ago(22), stopReason: 'replied_interested' });
await E(seq1, 'CEDAR FORK', { status: 'completed', currentStep: 4, nextStepAt: null, startedAt: ago(28), completedAt: ago(20) });
await E(seq1, 'BLUEBONNET', { status: 'completed', currentStep: 4, nextStepAt: null, startedAt: ago(9), completedAt: ago(0.1), stopReason: 'replied_interested' });
await E(seq1, 'STONE CREEK', { status: 'paused', currentStep: 1, nextStepAt: chi(-2, 10, 0), startedAt: ago(4) });
await E(seq1, 'MAGNOLIA', { status: 'stopped', currentStep: 2, nextStepAt: null, startedAt: ago(26), stopReason: 'replied' });
await E(seq2, 'BAYOU STATE', { currentStep: 0, nextStepAt: soon(35), startedAt: ago(0.2) });
await E(seq2, 'PRAIRIE WIND', { currentStep: 2, nextStepAt: soon(40), startedAt: ago(2) });
const gulf = await E(seq2, 'GULF BREEZE', { currentStep: 2, nextStepAt: chi(1, 9, 0), startedAt: ago(1) });
await E(seq2, 'CUMBERLAND GAP', { currentStep: 1, nextStepAt: chi(1, 9, 0), startedAt: ago(0.3) });
// Sent sequence emails (so the Enrollments tab shows counts), and one AI email waiting for approval.
for (const n of ['PECAN HOLLOW', 'TRI-RIVER', 'RED RIVER', 'CEDAR FORK', 'BLUEBONNET', 'MAGNOLIA']) {
  const e = await prisma.sequenceEnrollment.findFirst({ where: { sequenceId: seq1.id, carrierId: C(n).id } });
  await prisma.email.create({ data: { userId: u.id, carrierId: C(n).id, enrollmentId: e.id, toEmail: C(n).email, subject: `Keeping your truck loaded, ${C(n).companyName}`, body: 'Hi,\n\nThanks for picking up yesterday. Here is how Northline Dispatch works: we find the loads, negotiate the rate and handle the broker paperwork, so you can drive.\n\nMaya Brooks', status: 'sent', sentAt: new Date(e.startedAt.getTime() + day), createdAt: new Date(e.startedAt.getTime() + day) } });
}
await prisma.email.create({ data: { userId: u.id, carrierId: C('GULF BREEZE').id, enrollmentId: gulf.id, toEmail: C('GULF BREEZE').email, aiGenerated: true, status: 'review',
  subject: 'Dispatch help for Gulf Breeze Transport',
  body: 'Hi Andre,\n\nI am Maya with Northline Dispatch. We work with small carriers like Gulf Breeze Transport out of Mobile: we find the loads, negotiate with brokers and handle the paperwork, so your three trucks keep moving.\n\nWould a 10 minute call this week work for you?\n\nBest,\nMaya Brooks', createdAt: new Date(now.getTime() - 3 * 3600e3) } });

// Calls and notes (history).
const call = async (name, outcome, at, notes, durationSec = 40) => { await prisma.call.create({ data: { carrierId: C(name).id, userId: u.id, outcome, notes, durationSec, calledAt: at, provider: 'google_voice' } }); const c = C(name); if (!c._last || c._last < at) { c._last = at; await prisma.carrier.update({ where: { id: c.id }, data: { lastContactedAt: at } }); } };
const today = (min) => new Date(Math.min(now.getTime() - 60e3, chi(0, 9, 0).getTime() + min * 60e3));
await call('MAGNOLIA', 'no_answer', today(15), null, 20);
await call('IRON MESA', 'voicemail', today(25), 'Left a voicemail about the Dallas reload.', 35);
await call('BLUEBONNET', 'interested', today(40), 'Wants the agreement. Runs Texas to Georgia with five dry vans.', 540);
await call('CEDAR FORK', 'call_back', today(55), 'Driving. Asked for a call this afternoon.', 60);
await call('GULF BREEZE', 'no_answer', today(70), null, 20);
await call('PECAN HOLLOW', 'no_answer', ago(7), null, 20);
await call('PECAN HOLLOW', 'voicemail', ago(4), 'Left a voicemail. Mentioned Athens to Atlanta lanes.', 30);
await call('COPPER GATE', 'voicemail', ago(12), 'Left a voicemail about Nashville to Atlanta lanes.', 30);
await call('SUMMIT VIEW', 'call_back', ago(1.2), 'Asked to call back next week. Runs four dry vans out of Knoxville.', 180);
await call('TRI-RIVER', 'no_answer', ago(3), null, 20);
await call('HIGH PLAINS', 'follow_up', ago(2), 'Has a dispatcher now, open to a backup.', 240);
await call('PRAIRIE WIND', 'voicemail', ago(2), 'Left a voicemail. Two reefers out of Enid.', 30);
await prisma.carrierNote.create({ data: { carrierId: C('PECAN HOLLOW').id, authorId: u.id, body: 'Prefers calls before noon Eastern. One truck, wants Southeast regional runs.', createdAt: ago(5) } });
await prisma.carrierNote.create({ data: { carrierId: C('COPPER GATE').id, authorId: u.id, body: 'Two dry vans. Home on weekends in Clarksville.', createdAt: ago(11) } });

// Follow-ups.
const F = (name, data) => prisma.followUp.create({ data: { carrierId: C(name).id, userId: u.id, ...data } });
await F('BLUEBONNET', { type: 'call', title: 'Call back about the agreement', note: 'Rosa asked for the fee in writing', priority: 1, dueAt: chi(-1, 15, 30) });
await F('STONE CREEK', { type: 'email', title: 'Send the insurance checklist', dueAt: chi(-2, 10, 0), snoozeCount: 1 });
await F('RED RIVER', { type: 'call', title: 'Weekly check-in', note: 'Ask about next week\'s home time', recurrence: 'weekly', dueAt: later(1), remindMinutesBefore: 15 });
await F('RIVERBEND', { type: 'text', title: 'Confirm the trial start date', dueAt: later(2) });
await F('IRON MESA', { type: 'task', title: 'Update the W-9 on file', dueAt: later(3) });
await F('LONE OAK', { type: 'call', title: 'Call back: asked for the afternoon', priority: 2, dueAt: later(4), remindMinutesBefore: 15 });
await F('CEDAR FORK', { type: 'meeting', title: 'Review the first month', priority: 1, dueAt: later(5), remindMinutesBefore: 60 });
await F('SAWGRASS', { type: 'call', title: 'First call after the intro email', dueAt: chi(1, 9, 0) });
await F('MAGNOLIA', { type: 'email', title: 'Send the weekly statement', recurrence: 'weekly', dueAt: chi(1, 14, 0) });
await F('HIGH PLAINS', { type: 'call', title: 'Check if they still have a dispatcher', dueAt: chi(5, 9, 0) });
await F('DELTA PINE', { type: 'task', title: 'Look up their reefer lanes', dueAt: chi(6, 10, 0) });
await F('TRI-RIVER', { type: 'call', title: 'Second call', status: 'done', outcome: 'Left voicemail', dueAt: chi(-3, 10, 0), completedAt: chi(-3, 10, 20) });
await F('CEDAR FORK', { type: 'email', title: 'Send the carrier packet', status: 'done', outcome: 'Sent info', dueAt: chi(-2, 13, 0), completedAt: chi(-2, 13, 5) });
await F('BLUEBONNET', { type: 'call', title: 'Rate talk', status: 'done', outcome: 'Reached, interested', dueAt: chi(-1, 9, 30), completedAt: chi(-1, 9, 48) });
for (const c of all) {
  const next = await prisma.followUp.findFirst({ where: { carrierId: c.id, status: 'pending' }, orderBy: { dueAt: 'asc' } });
  await prisma.carrier.update({ where: { id: c.id }, data: { nextFollowUpAt: next?.dueAt ?? null } });
}

// Prospect lists.
const L = async (name, description, names, daysAgo) => {
  const list = await prisma.prospectList.upsert({ where: { id: (await prisma.prospectList.findFirst({ where: { ownerId: u.id, name } }))?.id || 'none' }, update: { description }, create: { ownerId: u.id, name, description, createdAt: ago(daysAgo) } });
  await prisma.prospectListItem.deleteMany({ where: { listId: list.id } });
  for (const [i, n] of names.entries()) await prisma.prospectListItem.create({ data: { listId: list.id, carrierId: C(n).id, addedAt: new Date(now.getTime() - i * 60e3) } });
};
await L('Southeast new authorities', 'New MC numbers in Georgia, Tennessee, Alabama and Mississippi', ['PECAN HOLLOW', 'SAWGRASS', 'COPPER GATE', 'STONE CREEK', 'DELTA PINE', 'GULF BREEZE'], 20);
await L('Texas dry vans', 'Small dry van fleets in Texas', ['TRI-RIVER', 'HIGH PLAINS', 'LONE OAK', 'BLUEBONNET'], 6);

if (flags.includes('scripts')) {
  const { STARTER_SCRIPTS } = await import('file:///D:/dispatch/server/src/routes/callScripts.js');
  for (const s of STARTER_SCRIPTS) await prisma.callScript.create({ data: { ...s, ownerId: u.id } });
}
console.log('prep done', { seq1: seq1.id, seq2: seq2.id, carriers: all.length, scripts: await prisma.callScript.count({ where: { ownerId: u.id } }) });
process.exit(0);
