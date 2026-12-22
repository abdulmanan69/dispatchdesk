// Small helpers shared by the Account help capture scripts (billing, trial, settings, extension).
import { execFileSync } from 'node:child_process';

export const MAYA_TRIAL = 'maya.17@northline-dispatch.test';   // billing, paying and the running trial
export const MAYA_ENDED = 'maya.08@northline-dispatch.test';   // a trial that ended
export const MAYA_PARTNER = 'maya.12@northline-dispatch.test'; // a partner account

/** Puts the demo copy in a state (see account-demo-data.mjs), then waits out the server's 10 s plan and session caches. */
export async function data(db, state, email) {
  if (!db) throw new Error('pass the path of your demo database copy as the third argument');
  const out = execFileSync('node', ['D:/dispatch/tools/help-shots/articles/account-demo-data.mjs', db, state, ...(email ? [email] : [])], { encoding: 'utf8' });
  console.log('data:', out.trim().split('\n').pop());
  await new Promise((r) => setTimeout(r, 11000));
}

/** One rectangle (CSS px) around several locators or rectangles, for snap({ clip }). */
export async function rect(s, ...targets) {
  const bs = (await Promise.all(targets.map((t) => s.box(t)))).filter(Boolean);
  if (bs.length !== targets.length) throw new Error('rect: a target was not found');
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y };
}

/** The rectangle of a piece of text inside an element (for a crop that starts in the middle of a sentence). */
export async function textRect(loc, text) {
  const r = await loc.first().evaluate((el, t) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const i = n.data.indexOf(t);
      if (i < 0) continue;
      const range = document.createRange(); range.setStart(n, i); range.setEnd(n, i + t.length);
      const b = range.getBoundingClientRect();
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    }
    return null;
  }, text);
  if (!r) throw new Error(`textRect: "${text}" not found`);
  return r;
}

/** A card of the app by its title. */
export const card = (page, title) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first();
/** A plan card on the Billing page by plan name. */
export const planCard = (page, name) => page.locator('div.rounded-xl').filter({ has: page.getByRole('heading', { name, exact: true, level: 3 }) }).first();
/** The parts of plan cards without the price: the name and description (top) and the feature list and button (bottom). */
export const planTop = (page, name) => [planCard(page, name).getByRole('heading', { level: 3 }), planCard(page, name).locator('p').first()];
export const planBottom = (page, name) => [planCard(page, name).locator('ul'), planCard(page, name).locator('ul + div')];
export const settle = async (page, ms = 500) => { await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(ms); };
export const noToasts = async (page) => { for (const b of await page.getByRole('button', { name: 'Dismiss' }).all()) await b.click().catch(() => {}); await page.waitForTimeout(200); };
