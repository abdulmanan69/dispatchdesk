import { config } from '../config.js';

/**
 * One gate for every request to data.transportation.gov (the FMCSA census, licensing, insurance, inspections).
 * The site limits requests per server address, and one Find leads search asks many datasets at once, so:
 *   - at most `concurrency` requests run at once in this process, and they start at least `gapMs` apart;
 *   - a 429 answer is retried up to `retries` times, after the Retry-After the site names or a growing wait;
 *   - while one request waits after a 429, no other request starts (they would only be refused too).
 * The caller still gets the last answer, so a 429 that outlasts every retry is handled as before.
 * Tests run with no retries and no gap unless they ask for them (setSocrataGate).
 */
const DEFAULTS = { retries: config.isTest ? 0 : 3, baseMs: 1200, maxWaitMs: 8000, concurrency: 4, gapMs: config.isTest ? 0 : 120 };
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
    for (let attempt = 0; ; attempt++) {
      await pace();
      const res = await run();
      if (res?.status !== 429 || attempt >= opts.retries) return res;
      const wait = Math.min(opts.maxWaitMs, retryAfterMs(res) || opts.baseMs * 2 ** attempt);
      pausedUntil = Math.max(pausedUntil, Date.now() + wait + Math.floor(Math.random() * 250));
    }
  } finally {
    const next = queue.shift();
    if (next) next();
    else active -= 1;
  }
}
