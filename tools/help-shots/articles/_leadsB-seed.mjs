// Demo copy only: fictional data for the Leads (part 2) help articles (Carrier list, carrier page, Market).
//   node tools/help-shots/articles/_leadsB-seed.mjs <path to the COPY of the demo database>
// Adds tags, email templates, about 30 more fictional carriers in every stage, and one carrier with a full history
// (contacts, notes, calls, follow-ups, emails, documents, a stored FMCSA profile). Safe to run again: it removes what it
// added before. Never point this at server/data/tutorial-demo.db or any real database.
const [db] = process.argv.slice(2);
if (!db || /server[\\/]data[\\/]/.test(db)) { console.error('usage: _leadsB-seed.mjs <copy.db>  (a copy outside server/data only)'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const { changeStage } = await import('file:///D:/dispatch/server/src/services/pipeline.js');
const { enrollCarriers } = await import('file:///D:/dispatch/server/src/services/sequenceEngine.js');

const DAY = 864e5;
const now = Date.now();
const ago = (days, h = 0) => new Date(now - days * DAY - h * 36e5);
const u = await prisma.user.findUniqueOrThrow({ where: { email: 'maya@northline-dispatch.test' } });
const stages = Object.fromEntries((await prisma.pipelineStage.findMany()).map((s) => [s.key, s.id]));
const TZ = { TX: 'America/Chicago', TN: 'America/Chicago', GA: 'America/New_York', LA: 'America/Chicago', AL: 'America/Chicago', MS: 'America/Chicago', FL: 'America/New_York', NC: 'America/New_York', SC: 'America/New_York', OK: 'America/Chicago', AR: 'America/Chicago', KY: 'America/New_York', MO: 'America/Chicago' };

// ── tags
const TAGS = [['Reefer', '#0ea5e9'], ['Owner-operator', '#16a34a'], ['New authority', '#8b5cf6'], ['Call back', '#f59e0b'], ['Needs factoring', '#ef4444']];
const tag = {};
for (const [name, color] of TAGS) tag[name] = await prisma.tag.upsert({ where: { ownerId_name: { ownerId: u.id, name } }, create: { ownerId: u.id, name, color }, update: { color } });

// ── email templates (the picker in "Email with a template")
const TEMPLATES = [
  ['Intro: dispatch for small fleets', 'Dispatch for {{company}}', 'Hi {{first_name}},\n\nThis is {{my_name}} with Northline Dispatch. We keep small fleets in {{state}} loaded on lanes they like, and we handle the broker calls and paperwork.\n\nDo you have ten minutes this week to talk about what {{company}} wants to run?'],
  ['Follow-up: still looking for loads?', 'Still looking for loads, {{first_name}}?', 'Hi {{first_name}},\n\nI wrote last week about dispatch for {{company}}. If the truck has open days coming up, reply with your home base and the lanes you like and I will send what I can book.'],
  ['Checking in after a call', 'Good talking with you, {{first_name}}', 'Hi {{first_name}},\n\nThanks for the call today. As promised, here is how we work: one flat percentage, no contract, and you approve every load before we book it.\n\nWhat day works to get {{company}} set up?'],
];
await prisma.emailTemplate.deleteMany({ where: { ownerId: u.id, name: { in: TEMPLATES.map((t) => t[0]) } } });
for (const [i, [name, subject, body]] of TEMPLATES.entries()) await prisma.emailTemplate.create({ data: { ownerId: u.id, name, subject, body, category: 'carrier', useCount: [14, 9, 4][i], lastUsedAt: ago(i + 1) } });

// ── more carriers. Fictional: USDOT 58xxxxx and MC 21xxxxx (beyond the issued ranges), phones (xxx) 555-01xx, emails on .test
// [name, city, state, stage, equipment, trucks, authority, source, tier, score, contact, tags, flags]
const MORE = [
  ['PINE BLUFF EXPRESS LLC', 'Pine Bluff', 'AR', 'prospecting', 'dry_van', 3, 'active', 'lead_generator', 'B', 68, 'Curtis Hall', ['Call back'], {}],
  ['GULF BREEZE REEFER INC', 'Mobile', 'AL', 'prospecting', 'reefer', 5, 'active', 'lead_generator', 'A', 82, 'Nadia Karim', ['Reefer'], { priority: 2 }],
  ['TWIN FORKS TRUCKING LLC', 'Tupelo', 'MS', 'prospecting', 'dry_van', 1, 'active', 'fmcsa_census', null, null, 'Wes Compton', ['Owner-operator'], {}],
  ['BLACK WARRIOR FREIGHT LLC', 'Tuscaloosa', 'AL', 'sequence', 'flatbed', 4, 'active', 'lead_generator', 'B', 61, 'Tyrone Banks', [], {}],
  ['OUACHITA HAULERS LLC', 'Monroe', 'LA', 'sequence', 'dry_van', 2, 'active', 'csv', null, null, 'Renee Fontenot', ['Needs factoring'], {}],
  ['PALMETTO ROAD CARRIERS', 'Florence', 'SC', 'sequence', 'reefer', 6, 'active', 'lead_generator', 'A', 76, 'Isaac Greene', ['Reefer'], { priority: 1 }],
  ['SANDHILLS TRANSPORT INC', 'Fayetteville', 'NC', 'opportunity', 'dry_van', 8, 'active', 'manual', null, null, 'Grace Lowery', [], { priority: 1 }],
  ['BAYOU STATE LOGISTICS LLC', 'Lafayette', 'LA', 'opportunity', 'flatbed', 3, 'active', 'lead_generator', 'A', 85, 'Andre Broussard', ['Call back'], { priority: 2 }],
  ['CUMBERLAND GAP FREIGHT', 'Middlesboro', 'KY', 'trial', 'dry_van', 2, 'active', 'lead_generator', 'B', 70, 'Shane Maddox', [], {}],
  ['WIREGRASS CARRIERS LLC', 'Dothan', 'AL', 'lead', 'dry_van', 1, 'pending', 'fmcsa_census', null, null, 'Lamar Dixon', ['New authority'], {}],
  ['TALL PINES HOTSHOT LLC', 'Nacogdoches', 'TX', 'lead', 'hotshot', 1, 'pending', 'lead_generator', 'C', 44, 'Cody Barrett', ['New authority', 'Owner-operator'], {}],
  ['DELTA QUEEN TRUCKING', 'Greenville', 'MS', 'lead', 'dry_van', 2, 'inactive', 'csv', null, null, 'Bobby Tate', [], {}],
  ['OZARK RIDGE TRANSPORT', 'Springfield', 'MO', 'lead', 'reefer', 7, 'active', 'lead_generator', 'B', 59, 'Megan Schultz', ['Reefer'], {}],
  ['COASTAL PLAIN FREIGHT LLC', 'Wilmington', 'NC', 'lead', 'dry_van', 3, 'active', 'lead_generator', 'B', 64, 'Devin Marsh', [], { noEmail: true }],
  ['PANHANDLE POWER ONLY LLC', 'Amarillo', 'TX', 'lead', 'power_only', 2, 'active', 'lead_generator', 'C', 49, 'Hector Ruiz', ['Owner-operator'], {}],
  ['RED CLAY HAULING LLC', 'Columbus', 'GA', 'lead', 'flatbed', 2, 'active', 'manual', null, null, 'Darius Webb', [], {}],
  ['SMOKY RIDGE FREIGHT INC', 'Sevierville', 'TN', 'lead', 'dry_van', 5, 'active', 'lead_generator', 'A', 78, 'Kayla Ogle', [], { priority: 1 }],
  ['LAKE COUNTRY CARRIERS', 'Eufaula', 'OK', 'lead', 'dry_van', 1, 'unknown', 'csv', null, null, 'Travis Kemp', [], {}],
  ['SUNCOAST BOX TRUCKS LLC', 'Ocala', 'FL', 'lead', 'box_truck', 3, 'none', 'manual', null, null, 'Yolanda Price', [], {}],
  ['BIG THICKET TRANSPORT', 'Beaumont', 'TX', 'lead', 'tanker', 4, 'active', 'lead_generator', 'B', 57, 'Earl Guidry', [], { doNotCall: true }],
  ['PIEDMONT LINE HAUL LLC', 'Greensboro', 'NC', 'lead', 'dry_van', 6, 'active', 'lead_generator', 'B', 66, 'Simone Avery', [], {}],
  ['CANE RIVER FREIGHT LLC', 'Natchitoches', 'LA', 'lead', 'reefer', 2, 'active', 'lead_generator', 'A', 80, 'Paul Metoyer', ['Reefer', 'Call back'], { priority: 1 }],
  ['HILL COUNTRY HAULERS', 'Kerrville', 'TX', 'lead', 'flatbed', 1, 'active', 'fmcsa_census', null, null, 'Jesse Villarreal', ['Owner-operator'], {}],
  ['TOMBIGBEE TRUCKING LLC', 'Columbus', 'MS', 'lead', 'dry_van', 2, 'active', 'lead_generator', 'C', 51, 'Alvin Sykes', [], {}],
  ['FLINT RIVER EXPRESS INC', 'Albany', 'GA', 'lead', 'dry_van', 4, 'active', 'lead_generator', 'B', 62, 'Monique Daniels', [], { noEmail: true }],
  ['CROSS TIMBERS CARRIERS', 'Denton', 'TX', 'lead', 'step_deck', 3, 'active', 'lead_generator', 'B', 60, 'Blake Sorensen', [], { doNotEmail: true }],
  ['MUSCLE SHOALS FREIGHT', 'Florence', 'AL', 'lead', 'dry_van', 2, 'active', 'csv', null, null, 'Rita Calloway', ['Needs factoring'], {}],
  ['OLD HICKORY TRANSPORT', 'Lebanon', 'TN', 'archived', 'dry_van', 1, 'inactive', 'lead_generator', 'C', 38, 'Glen Hargrove', [], {}],
];
const HERO = { dot: '5826431', mc: '2132085', name: 'MESQUITE FLATS TRANSPORT LLC' };
const dotOf = (i) => String(5870114 + i * 3917);
const mcOf = (i) => String(2107264 + i * 211);
await prisma.carrier.deleteMany({ where: { ownerId: u.id, OR: [{ dotNumber: { in: [HERO.dot, ...MORE.map((_, i) => dotOf(i))] } }, { mcNumber: HERO.mc }] } });

for (const [i, [name, city, state, stage, equipment, trucks, authority, source, tier, score, contact, tags, f]] of MORE.entries()) {
  const first = contact.split(' ')[0].toLowerCase();
  const domain = `${name.split(' ')[0].toLowerCase()}${name.split(' ')[1].toLowerCase()}.test`;
  const phone = `(${['870', '251', '662', '205', '318', '843', '910', '337', '606', '334', '936', '662', '417', '910', '806', '706', '865', '918', '352', '409', '336', '318', '830', '662', '229', '940', '256', '615'][i]}) 555-01${String(52 + i).padStart(2, '0')}`;
  const created = ago(3 + i * 2, i);
  const touched = ['prospecting', 'sequence', 'opportunity', 'trial'].includes(stage) || i % 4 === 0;
  const c = await prisma.carrier.create({ data: {
    ownerId: u.id, stageId: stages[stage], companyName: name, dotNumber: dotOf(i), mcNumber: authority === 'none' ? null : mcOf(i), phone: phone.replace(/\D/g, ''),
    email: f.noEmail ? null : `${first}@${domain}`, city: city.toUpperCase(), state, timezone: TZ[state], equipment, fleetSize: trucks, drivers: trucks + (i % 2),
    authorityStatus: authority, authorityDate: authority === 'pending' || authority === 'none' ? null : ago(120 + i * 67),
    operatingStatus: { active: 'Authority active · insurance on file', pending: 'Authority pending', inactive: 'Authority inactive', none: 'No MC authority', unknown: null }[authority],
    source, leadTier: tier, leadScore: score, priority: f.priority || 0, doNotCall: !!f.doNotCall, doNotEmail: !!f.doNotEmail,
    createdAt: created, stageChangedAt: created, lastContactedAt: touched ? ago(1 + (i % 6), 2) : null,
    contacts: { create: { name: contact, phone: phone.replace(/\D/g, ''), email: f.noEmail ? null : `${first}@${domain}`, isPrimary: true, title: 'Owner' } },
    tags: { create: tags.map((t) => ({ tagId: tag[t].id })) },
  } });
  await prisma.activity.create({ data: { userId: u.id, carrierId: c.id, type: 'carrier_created', summary: `Added carrier ${name}`, createdAt: created } });
  if (touched) {
    const when = ago(1 + (i % 6), 2);
    const outcome = ['no_answer', 'voicemail', 'call_back', 'interested'][i % 4];
    await prisma.call.create({ data: { carrierId: c.id, userId: u.id, outcome, durationSec: outcome === 'interested' ? 420 : 40, calledAt: when, provider: 'google_voice' } });
    await prisma.activity.create({ data: { userId: u.id, carrierId: c.id, type: 'call', summary: `Call to ${name}: ${outcome.replace(/_/g, ' ')}`, createdAt: when } });
  }
  if (stage === 'opportunity' || stage === 'trial') await changeStage(u, c, stage);
}
// tags on a few of the carriers that were already there
const older = await prisma.carrier.findMany({ where: { ownerId: u.id, companyName: { in: ['RIVERBEND REEFER LLC', 'SAWGRASS EXPRESS LLC', 'PECAN HOLLOW TRANSPORT', 'LONE OAK FREIGHT LLC', 'RED RIVER TRANSPORT LLC'] } } });
const olderTags = { 'RIVERBEND REEFER LLC': ['Reefer'], 'SAWGRASS EXPRESS LLC': ['Owner-operator', 'Call back'], 'PECAN HOLLOW TRANSPORT': ['Owner-operator'], 'LONE OAK FREIGHT LLC': ['New authority'], 'RED RIVER TRANSPORT LLC': ['Needs factoring'] };
for (const c of older) for (const t of olderTags[c.companyName]) await prisma.carrierTag.upsert({ where: { carrierId_tagId: { carrierId: c.id, tagId: tag[t].id } }, create: { carrierId: c.id, tagId: tag[t].id }, update: {} });

// ── the carrier with a full history: Mesquite Flats Transport LLC (fictional, the same carrier as the Carrier check film)
const stored = await prisma.carrier.findFirst({ where: { dotNumber: HERO.dot, fmcsaSnapshot: { not: null }, NOT: { ownerId: u.id } }, select: { fmcsaSnapshot: true } });
const profile = stored ? JSON.parse(stored.fmcsaSnapshot).profile : null;
if (profile) profile.fetchedAt = new Date(now - 20 * 60000).toISOString(); // the server reuses a stored profile for 24 hours
const added = ago(9, 3);
const hero = await prisma.carrier.create({ data: {
  ownerId: u.id, stageId: stages.lead, companyName: HERO.name, dotNumber: HERO.dot, mcNumber: HERO.mc, phone: '9795550163', email: 'ramon@mesquiteflats.test',
  address: '5600 MESQUITE FLATS RD', city: 'BRYAN', state: 'TX', zip: '77807', timezone: 'America/Chicago', equipment: 'dry_van', fleetSize: 4, drivers: 4,
  authorityStatus: 'active', authorityDate: new Date('2023-03-07T12:00:00Z'), operatingStatus: 'Authority active · insurance on file',
  source: 'lead_generator', leadTier: 'A', leadScore: 83, leadSignals: JSON.stringify([{ key: 'small_fleet', label: '4 trucks', points: 15, group: 'fit', tone: 'good' }, { key: 'cell_phone', label: 'Cell phone', points: 10, group: 'reach', tone: 'good' }, { key: 'insurance', label: 'Insurance on file', points: 8, group: 'quality', tone: 'good' }]), priority: 1,
  createdAt: added, stageChangedAt: added, lastContactedAt: ago(1, 2),
  fmcsaSnapshot: profile ? JSON.stringify({ profile }) : null, fmcsaCheckedAt: profile ? new Date(profile.fetchedAt) : null,
  contacts: { create: [
    { name: 'Ramon Estrada', title: 'Owner', phone: '9795550163', email: 'ramon@mesquiteflats.test', isPrimary: true, createdAt: added },
    { name: 'Elena Estrada', title: 'Office and paperwork', phone: '9795550171', email: 'office@mesquiteflats.test', createdAt: ago(4) },
  ] },
  tags: { create: [{ tagId: tag['Owner-operator'].id }, { tagId: tag['Call back'].id }] },
  notes: { create: [
    { authorId: u.id, body: 'Runs Texas triangle and Bryan to Shreveport. Wants to be home Friday night. Will not go north of Oklahoma City in winter.', pinned: true, createdAt: ago(1, 2) },
    { authorId: u.id, body: 'Ramon said their current dispatcher takes 8% and books too many short hauls. Open to a trial with one truck first.', createdAt: ago(1, 1) },
    { authorId: u.id, body: 'Best time to call is before 7 AM or after 4 PM Central. Elena handles insurance and W-9.', createdAt: ago(4, 5) },
  ] },
} });
const act = (type, summary, when, metadata) => prisma.activity.create({ data: { userId: u.id, carrierId: hero.id, type, summary, createdAt: when, metadata: metadata ? JSON.stringify(metadata) : null } });
await act('carrier_created', `Added carrier ${HERO.name}`, added);
const CALLS = [
  ['no_answer', null, 25, ago(6, 4)],
  ['voicemail', 'Left a voicemail with my callback number.', 45, ago(4, 6)],
  ['interested', 'Spoke with Ramon. 4 dry vans, wants better lanes out of Bryan. Send the agreement after he talks to his partner.', 540, ago(1, 2)],
];
for (const [outcome, notes, durationSec, calledAt] of CALLS) {
  await prisma.call.create({ data: { carrierId: hero.id, userId: u.id, outcome, notes, durationSec, calledAt, provider: 'google_voice' } });
  await act('call', `Call to ${HERO.name}: ${outcome.replace(/_/g, ' ')}${notes ? `. ${notes}` : ''}`, calledAt);
}
await act('text', `Text sent to ${HERO.name}: Hi Ramon, Maya with Northline Dispatch. Tried you this morning, call me back when you are parked.`, ago(4, 5), { direction: 'outbound' });
await act('note', `Note on ${HERO.name}: Best time to call is before 7 AM or after 4 PM Central. Elena handles insurance and W-9.`, ago(4, 5));
await act('note', `Note on ${HERO.name}: Runs Texas triangle and Bryan to Shreveport. Wants to be home Friday night.`, ago(1, 2));
await prisma.email.create({ data: { userId: u.id, carrierId: hero.id, toEmail: 'ramon@mesquiteflats.test', subject: 'Dispatch for MESQUITE FLATS TRANSPORT LLC', body: 'Hi Ramon,\n\nThis is Maya Brooks with Northline Dispatch. We keep small fleets in TX loaded on lanes they like, and we handle the broker calls and paperwork.', status: 'sent', sentAt: ago(5, 3), repliedAt: ago(4, 20), createdAt: ago(5, 3) } });
await prisma.email.create({ data: { userId: u.id, carrierId: hero.id, toEmail: 'ramon@mesquiteflats.test', subject: 'Good talking with you, Ramon', body: 'Hi Ramon,\n\nThanks for the call today. As promised, here is how we work: one flat percentage, no contract, and you approve every load before we book it.', status: 'sent', sentAt: ago(1, 1), createdAt: ago(1, 1) } });
await act('email', `Email to ${HERO.name}: Dispatch for MESQUITE FLATS TRANSPORT LLC`, ago(5, 3));
await act('email', `Email to ${HERO.name}: Good talking with you, Ramon`, ago(1, 1));
const tomorrow = new Date(now + DAY); tomorrow.setUTCHours(16, 0, 0, 0);
await prisma.followUp.create({ data: { carrierId: hero.id, userId: u.id, dueAt: tomorrow, type: 'call', title: 'Call Ramon about the agreement', note: 'He is talking to his partner tonight.', priority: 1 } });
await prisma.followUp.create({ data: { carrierId: hero.id, userId: u.id, dueAt: ago(4, 6), type: 'call', title: 'Second call attempt', note: 'Try before 7 AM.', status: 'done', completedAt: ago(4, 6) } });
await prisma.carrier.update({ where: { id: hero.id }, data: { nextFollowUpAt: tomorrow } });
for (const [type, originalName, sizeBytes, expiresAt, days] of [['coi', 'Certificate of insurance 2026.pdf', 184320, new Date('2027-03-01T12:00:00Z'), 3], ['w9', 'W-9 Mesquite Flats Transport.pdf', 96256, null, 3], ['other', 'Signed text and call consent form.pdf', 71680, null, 1]]) {
  await prisma.document.create({ data: { ownerId: u.id, uploadedById: u.id, carrierId: hero.id, type, originalName, storedName: `help-demo-${hero.id}-${type}.pdf`, mimeType: 'application/pdf', sizeBytes, expiresAt, source: 'upload', createdAt: ago(days) } });
}
await changeStage(u, hero, 'opportunity');
await prisma.opportunity.update({ where: { carrierId: hero.id }, data: { estimatedValueCents: 280000, probability: 50 } });
await prisma.activity.updateMany({ where: { carrierId: hero.id, type: 'stage_change' }, data: { createdAt: ago(1, 2) } });
await prisma.carrier.update({ where: { id: hero.id }, data: { stageChangedAt: ago(1, 2) } });
const seq = await prisma.emailSequence.findFirst({ where: { ownerId: u.id, active: true } });
if (seq) await enrollCarriers(u, seq.id, [await prisma.carrier.findUnique({ where: { id: hero.id } })]);
await prisma.carrier.update({ where: { id: hero.id }, data: { stageId: stages.opportunity } });

console.log('carriers', await prisma.carrier.count({ where: { ownerId: u.id } }), 'hero', hero.id, 'profile', !!profile);
process.exit(0);
