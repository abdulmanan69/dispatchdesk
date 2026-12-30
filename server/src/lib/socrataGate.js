import { config } from '../config.js';

/**
 * One gate for every request to data.transportation.gov (the FMCSA census, licensing, insurance, inspections).
 * The site limits requests per server address, and one Find leads search asks many datasets at once, so:
 *   - at most `concurrency` requests run at once in this process, and they start at least `gapMs` apart;
 *   - a 429 answer is retried up to `retries` times, after the Retry-After the site names or a short growing wait;
 *   - while one request waits for a Retry-After the site named, no other request starts (they would be refused too).
 *   - a request that fails with no answer (a timeout, a dropped connection) or with a 502, 503 or 504 is tried again up to `errorRetries` times.
 * The caller still gets the last answer, so a 429 that outlasts every retry is handled as before.
 * Tests run with no retries and no gap unless they ask for them (setSocrataGate).
 *
 * Measured on 2026-12-29: the census dataset refuses about half of all requests at random with a 429 and no
 * Retry-After, with or without an app token and however far apart the requests are. The site is shedding load; it is
 * not a quota that a long wait clears. So a 429 without Retry-After is retried soon and many times, and only that one
 * request waits. A 429 that names a Retry-After is a real limit: then every request waits that long.
 */
const DEFAULTS = { retries: config.isTest ? 0 : 7, errorRetries: config.isTest ? 0 : 2, baseMs: 350, maxWaitMs: 8000, concurrency: 4, gapMs: config.isTest ? 0 : 120 };
/** The wait before retry `attempt` when the site names none: it grows slowly and stays under 3 seconds. */
const shortWait = (attempt) => Math.min(opts.maxWaitMs, 3000, opts.baseMs * 1.4 ** attempt);
const opts = { ...DEFAULTS };
let active = 0;
const queue = [];
let pausedUntil = 0;
let lastStart = 0;

const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** Change the gate (tests). No argument: back to the defaults, with nothing waiting. */
export function setSocrataGate(next) {
  Object.assign(opts, next || DEFAULTS);
  if (!next) { pausedUntil = 0; lastStart = 0; }
}

async function pace() {
  for (;;) {
    const now = Date.now();
    // A clock that jumped back (a server time change) must never leave requests waiting for the old time.
    if (lastStart > now) lastStart = 0;
    const limit = opts.maxWaitMs + 250;
    if (pausedUntil - now > limit) pausedUntil = now + limit;
    const wait = Math.max(pausedUntil - now, opts.gapMs > 0 ? lastStart + opts.gapMs - now : 0);
    if (wait <= 0) break;
    await sleep(wait);
  }
  lastStart = Date.now();
}

/** Seconds from a Retry-After header, or 0. */
function retryAfterMs(res) {
  const n = Number(res?.headers?.get?.('retry-after'));
  return Number.isFinite(n) && n > 0 ? n * 1000 : 0;
}

/**
 * Run one request through the gate. `run` makes the request and returns the Response; it is called again for each
 * retry, so it must build a fresh timeout signal each time.
 */
export async function socrataGate(run) {
  if (active >= opts.concurrency) await new Promise((resolve) => { queue.push(resolve); });
  else active += 1;
  try {
    let failures = 0;
    for (let attempt = 0; ; attempt++) {
      await pace();
      let res;
      try {
        res = await run();
      } catch (err) {
        // A request that timed out or lost its connection is tried again: the same census query is answered in
        // 2 seconds or in 20 at random, so the next try is usually quick. The last failure goes to the caller.
        if (failures >= opts.errorRetries) throw err;
        failures += 1;
        attempt -= 1;
        continue;
      }
      // The site's own "try later" answers (502, 503, 504) are tried again like a failure with no answer.
      if ([502, 503, 504].includes(res?.status) && failures < opts.errorRetries) {
        failures += 1;
        attempt -= 1;
        await sleep(opts.baseMs * (0.75 + Math.random() * 0.5));
        continue;
      }
      if (res?.status !== 429 || attempt >= opts.retries) return res;
      const named = retryAfterMs(res);
      if (named) pausedUntil = Math.max(pausedUntil, Date.now() + Math.min(opts.maxWaitMs, named) + Math.floor(Math.random() * 250));
      else await sleep(shortWait(attempt) * (0.75 + Math.random() * 0.5));
    }
  } finally {
    const next = queue.shift();
    if (next) next();
    else active -= 1;
  }
}
