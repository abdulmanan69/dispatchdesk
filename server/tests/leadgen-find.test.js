import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import { registerUser, prisma } from './helpers.js';
import { clearCensusCache } from '../src/services/carriers/fmcsaCensus.js';
import { setFmcsaFetch } from '../src/services/brokers/fmcsa.js';
import { clearAuthorityCache } from '../src/services/carriers/authority.js';
import { licensingFake } from './licensingFake.js';

const row = (dot) => ({
  dot_number: String(dot), legal_name: `CARRIER ${dot} LLC`, phone: `61455${String(dot).padStart(5, '0').slice(-5)}`, email_address: `ops${dot}@carrier.test`,
  phy_city: 'COLUMBUS', phy_state: 'OH', phy_zip: '43004', power_units: '3', status_code: 'A', add_date: '20260601',
  carrier_operation: 'A', docket1prefix: 'MC', docket1: String(900000 + Number(dot)), crgo_genfreight: 'X',
});
function mockCensus(rows) {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const offset = Number(new URL(String(url)).searchParams.get('$offset') || 0);
    return { ok: true, status: 200, json: async () => (offset === 0 ? rows : []) };
  }));
}
const criteria = { states: ['OH'], minPowerUnits: 1, maxPowerUnits: 10, authorityAgeMaxMonths: 24, requirePhone: true, requireMc: true };

describe('Find leads (no saved generator)', () => {
  let A; let B;
  beforeAll(async () => {
    A = await registerUser();
    B = await registerUser();
    setFmcsaFetch(licensingFake().fetch);
  });
  afterAll(() => setFmcsaFetch(null));
  afterEach(() => { vi.unstubAllGlobals(); clearCensusCache(); clearAuthorityCache(); });

  it('brings leads into the CRM without a generator in the list or in the plan count', async () => {
    mockCensus([row(71), row(72)]);
    const res = await A.agent.post('/api/lead-generators/find').send({ criteria, minScore: 0 });
    expect(res.status).toBe(200);
    expect(res.body.run).toMatchObject({ created: 2 });
    expect(res.body.carriers.map((c) => c.dotNumber).sort()).toEqual(['71', '72']);
    expect(await prisma.carrier.count({ where: { ownerId: A.user.id, source: 'lead_generator' } })).toBe(2);
    const list = (await A.agent.get('/api/lead-generators')).body;
    expect(list.items).toHaveLength(0);
    expect(list.entitlements.generators).toBe(0);
    expect(list.entitlements.usedThisMonth).toBe(2);
    expect(list.quick.criteria.states).toEqual(['OH']);
  });

  it('keeps one hidden search per user and shows its runs in the history', async () => {
    mockCensus([row(73)]);
    const res = await A.agent.post('/api/lead-generators/find').send({ criteria: { ...criteria, states: ['OH', 'TX'] }, minScore: 0, batchSize: 150 });
    expect(res.status).toBe(200);
    const rows = await prisma.leadGenerator.findMany({ where: { ownerId: A.user.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ quick: true, autoRun: false, batchSize: 150 });
    const runs = (await A.agent.get('/api/lead-generators/runs')).body.items;
    expect(runs).toHaveLength(2);
    expect(runs[0].generatorName).toBe('Quick search');
  });

  it('keeps the leads it found when FMCSA refuses part of the search', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const u = new URL(String(url));
      if (/'TX'/.test(u.searchParams.get('$where') || '')) return { ok: false, status: 429, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => (Number(u.searchParams.get('$offset') || 0) === 0 ? [row(81), row(82)] : []) };
    }));
    const res = await A.agent.post('/api/lead-generators/find').send({ criteria: { ...criteria, states: ['OH', 'TX'] }, minScore: 0 });
    expect(res.status).toBe(200);
    expect(res.body.run.created).toBe(2);
    expect(res.body.run.message).toMatch(/FMCSA slowed our requests down/);
    clearCensusCache();
    // Nothing found and still refused: the plain rate-limit error.
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 429, json: async () => ({}) })));
    const none = await A.agent.post('/api/lead-generators/find').send({ criteria, minScore: 0 });
    expect(none.body.run).toMatchObject({ status: 'error', created: 0 });
    expect(none.body.run.message).toMatch(/census is busy/i);
  });

  it('validates the filters and stays private to the user', async () => {
    expect((await A.agent.post('/api/lead-generators/find').send({ criteria: { states: [] } })).status).toBe(400);
    const other = (await B.agent.get('/api/lead-generators')).body;
    expect(other.quick).toBeNull();
    expect((await B.agent.get('/api/lead-generators/runs')).body.items).toHaveLength(0);
  });
});
