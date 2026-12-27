// Demo copy only: fictional lead generator runs and a second generator for the leadsA Help Center screenshots.
//   node tools/help-shots/articles/_leadsA-seed.mjs <path to the COPY of the demo database>
// Never point this at server/data/tutorial-demo.db or any real database. Safe to run again (it replaces its own rows).
const [db] = process.argv.slice(2);
if (!db || /server[\\/]data[\\/]/.test(db)) { console.error('usage: _leadsA-seed.mjs <copy.db>  (a copy outside server/data only)'); process.exit(1); }
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const u = await prisma.user.findUniqueOrThrow({ where: { email: 'maya@northline-dispatch.test' } });
const H = 3600e3, D = 24 * H, now = Date.now();
const main = await prisma.leadGenerator.findFirstOrThrow({ where: { ownerId: u.id, name: 'Southeast new MCs' } });
await prisma.leadGenerator.update({ where: { id: main.id }, data: { batchSize: 100, nextRunAt: new Date(now + 20 * H), lastRunAt: new Date(now - 4 * H) } });
const criteria = {
  states: ['TX'], cargo: [], minPowerUnits: 1, maxPowerUnits: 3, authorityAgeMinMonths: null, authorityAgeMaxMonths: null,
  requirePhone: true, requireEmail: false, requireMc: true, activeOnly: true, interstateOnly: true, forHireOnly: true, equipment: ['reefer'], playbook: 'owner_operators',
};
await prisma.leadGenerator.deleteMany({ where: { ownerId: u.id, name: 'Texas reefer owner-operators' } });
const second = await prisma.leadGenerator.create({ data: { ownerId: u.id, name: 'Texas reefer owner-operators', criteria: JSON.stringify(criteria), batchSize: 100, stageKey: 'prospecting', minScore: 55, autoRun: false, frequency: 'weekly', lastRunAt: new Date(now - 2 * D), createdAt: new Date(now - 9 * D) } });
await prisma.leadGenRun.deleteMany({ where: { ownerId: u.id } });
const ex = (o) => JSON.stringify({ teamClaimed: 0, suppressed: 0, unsafe: 0, filtered: 0, sharedContact: 0, inactiveAuthority: 0, addressMill: 0, linkedInactive: 0, outOfService: 0, ...o });
const runs = [
  [main.id, 'scheduled', 'ok', 4 * H, 8, 412, 9, 31, 'Added 8 new leads. Read 412 carriers this run; the next run continues where this one stopped. Enrolled 8 in "New authority outreach". 14 skipped: authority not active.', { inactiveAuthority: 14, sharedContact: 6, outOfService: 2 }],
  [main.id, 'scheduled', 'ok', 28 * H, 6, 388, 17, 26, 'Added 6 new leads. Read 388 carriers this run; the next run continues where this one stopped. Enrolled 6 in "New authority outreach". 11 skipped: authority not active.', { inactiveAuthority: 11, sharedContact: 4 }],
  [second.id, 'manual', 'exhausted', 2 * D, 3, 57, 12, 19, 'Added 3 new leads. All 57 carriers matching these filters were checked: 12 already in your CRM, 9 outside your filters, 5 share a phone or email with other carriers (likely have a dispatcher), 9 authority not active, 19 below your minimum score. Widen the filters (more states, a longer authority age range, fewer contact requirements) to find more.', { filtered: 9, sharedContact: 5, inactiveAuthority: 9 }],
  [main.id, 'scheduled', 'ok', 52 * H, 0, 0, 0, 0, null, {}],
  [main.id, 'manual', 'error', 3 * D + 2 * H, 0, 0, 0, 0, 'Could not verify operating authority with FMCSA right now. No leads were added; try again in a few minutes.', {}],
];
runs[3] = [main.id, 'scheduled', 'ok', 52 * H, 5, 400, 22, 35, 'Added 5 new leads. Read 400 carriers this run; the next run continues where this one stopped. Enrolled 5 in "New authority outreach". 9 skipped: authority not active.', { inactiveAuthority: 9, sharedContact: 3 }];
for (const [generatorId, trigger, status, ago, created, scanned, skipped, belowScore, message, e] of runs) {
  await prisma.leadGenRun.create({ data: { generatorId, ownerId: u.id, trigger, status, created, scanned, skipped, belowScore, message, exclusions: ex(e), carrierIds: '[]', createdAt: new Date(now - ago) } });
}
console.log('seeded', runs.length, 'runs and generator', second.name);
process.exit(0);
