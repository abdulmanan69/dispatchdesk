import { describe, it, expect, afterEach } from 'vitest';

const { socrataGate, setSocrataGate } = await import('../src/lib/socrataGate.js');
const { query, clearCensusCache } = await import('../src/services/carriers/fmcsaCensus.js');

const ok = (rows) => ({ ok: true, status: 200, json: async () => rows });
const refused = (retryAfter) => ({ ok: false, status: 429, headers: { get: (h) => (h === 'retry-after' ? retryAfter : null) }, json: async () => ({}) });

describe('socrata gate: pacing and retries for data.transportation.gov', () => {
  afterEach(() => { setSocrataGate(); clearCensusCache(); });

  it('retries a 429 and returns the answer that follows', async () => {
    setSocrataGate({ retries: 3, baseMs: 5, maxWaitMs: 20, gapMs: 0 });
    let calls = 0;
    const res = await socrataGate(async () => (++calls < 3 ? refused() : ok([1])));
    expect(res.status).toBe(200);
    expect(calls).toBe(3);
  });

  it('gives the 429 back when every retry is refused', async () => {
    setSocrataGate({ retries: 2, baseMs: 5, maxWaitMs: 20, gapMs: 0 });
    let calls = 0;
    const res = await socrataGate(async () => { calls++; return refused(); });
    expect(res.status).toBe(429);
    expect(calls).toBe(3);
  });

  it('waits the time the site names, up to the limit', async () => {
    setSocrataGate({ retries: 1, baseMs: 5, maxWaitMs: 60, gapMs: 0 });
    const at = [];
    await socrataGate(async () => { at.push(Date.now()); return at.length === 1 ? refused('30') : ok([]); });
    expect(at[1] - at[0]).toBeGreaterThanOrEqual(55);
    expect(at[1] - at[0]).toBeLessThan(2000);
  });

  it('never runs more requests at once than the limit, and holds the others back for the time the site names', async () => {
    setSocrataGate({ retries: 2, baseMs: 40, maxWaitMs: 40, gapMs: 0, concurrency: 2 });
    let running = 0;
    let most = 0;
    let first = true;
    let refusedAt = 0;
    const starts = [];
    const job = () => socrataGate(async () => {
      running++;
      most = Math.max(most, running);
      starts.push(Date.now());
      await new Promise((r) => { setTimeout(r, 5); });
      running--;
      if (first) { first = false; refusedAt = Date.now(); return refused('30'); }
      return ok([]);
    });
    const out = await Promise.all(Array.from({ length: 6 }, job));
    expect(most).toBeLessThanOrEqual(2);
    expect(out.every((r) => r.status === 200)).toBe(true);
    // Nothing starts in the pause that follows the 429.
    expect(starts.filter((t) => t > refusedAt && t < refusedAt + 35)).toHaveLength(0);
  });

  it('a 429 with no wait named is retried soon and does not hold the other requests back', async () => {
    setSocrataGate({ retries: 7, baseMs: 30, maxWaitMs: 8000, gapMs: 0, concurrency: 4 });
    let first = true;
    let refusedAt = 0;
    const starts = [];
    const job = () => socrataGate(async () => {
      if (first) { first = false; refusedAt = Date.now(); return refused(); }
      starts.push(Date.now());
      return ok([]);
    });
    const slow = job();
    await new Promise((r) => { setTimeout(r, 2); });
    const quick = await job();
    expect(quick.status).toBe(200);
    // The second request did not wait for the first one's retry.
    expect(starts[0] - refusedAt).toBeLessThan(20);
    expect((await slow).status).toBe(200);
  });

  it('gets through the random refusals the census gives: seven in a row still end in an answer', async () => {
    setSocrataGate({ retries: 7, baseMs: 2, maxWaitMs: 8000, gapMs: 0 });
    let calls = 0;
    const res = await socrataGate(async () => (++calls <= 7 ? refused() : ok([1])));
    expect(res.status).toBe(200);
    expect(calls).toBe(8);
  });

  it('tries again after a timeout and gives the last failure back when every try fails', async () => {
    setSocrataGate({ retries: 0, errorRetries: 2, gapMs: 0 });
    let calls = 0;
    const res = await socrataGate(async () => { if (++calls < 3) throw new Error('The operation was aborted due to timeout'); return ok([1]); });
    expect(res.status).toBe(200);
    expect(calls).toBe(3);
    calls = 0;
    await expect(socrataGate(async () => { calls++; throw new Error('timeout'); })).rejects.toThrow('timeout');
    expect(calls).toBe(3);
    // A census query that timed out once still returns its rows.
    calls = 0;
    const rows = await query({ $where: "phy_state='IL'" }, async () => { if (++calls < 2) throw new Error('timeout'); return ok([{ dot_number: '9' }]); });
    expect(rows).toEqual([{ dot_number: '9' }]);
  });

  it('tries again after a 503 from the site, and gives the 503 back when it stays', async () => {
    setSocrataGate({ retries: 0, errorRetries: 2, baseMs: 2, gapMs: 0 });
    const busy = { ok: false, status: 503, json: async () => ({ message: 'Service unavailable' }) };
    let calls = 0;
    expect((await socrataGate(async () => (++calls < 3 ? busy : ok([1])))).status).toBe(200);
    expect(calls).toBe(3);
    calls = 0;
    expect((await socrataGate(async () => { calls++; return busy; })).status).toBe(503);
    expect(calls).toBe(3);
  });

  it('a census query gets through a short 429 without an error', async () => {
    setSocrataGate({ retries: 3, baseMs: 5, maxWaitMs: 20, gapMs: 0 });
    let calls = 0;
    const rows = await query({ $where: "phy_state='TX'" }, async () => (++calls < 2 ? refused() : ok([{ dot_number: '7' }])));
    expect(rows).toEqual([{ dot_number: '7' }]);
    // The fail-fast back-off was not started: the next query goes upstream.
    await query({ $where: "phy_state='GA'" }, async () => { calls++; return ok([]); });
    expect(calls).toBe(3);
  });
});
