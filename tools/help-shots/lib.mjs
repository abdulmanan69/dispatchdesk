// Screenshot helper for Help Center articles. It drives a LOCAL copy of the fictional "Northline Dispatch" demo workspace
// (an Express server that serves the built client and the API on one port). Nothing here touches production.
//
//   const s = await open({ port: 3201, out: 'C:/.../raw/how-to-use-x' });
//   await s.go('/app/carriers');
//   await s.snap('01-carrier-list', { clip: s.page.locator('main'), marks: [[1, s.page.getByRole('button', { name: 'Add carrier' })]] });
//   await s.close();
//
// Then: python tools/help-shots/annotate.py <raw dir> <slug>   (draws the orange boxes and numbers, writes the JPEGs)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire('D:/dispatch/e2e/package.json');
const { chromium } = require('@playwright/test');
const DPR = 2;

/**
 * Opens the demo app, signed in as the fictional demo user.
 * allow: extra outside hosts to let through (RegExp list), e.g. map tiles. Every other outside request is blocked.
 * fixtures: { '/api/path': (json) => json } to patch a JSON answer of the local API for the screenshot.
 */
export async function open({ port, out, allow = [], fixtures = {}, viewport = { width: 1120, height: 860 }, login = true, email, timezoneId = 'America/Chicago' }) {
  if (!port || !out) throw new Error('open({ port, out }) needs both');
  fs.mkdirSync(out, { recursive: true });
  const BASE = `http://localhost:${port}`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport, colorScheme: 'light', deviceScaleFactor: DPR, timezoneId, locale: 'en-US', serviceWorkers: 'block', baseURL: BASE });
  await ctx.addInitScript(() => { try { localStorage.setItem('dd_theme', 'light'); } catch { /* private mode */ } });
  // Production has Google and Microsoft sign-in turned on; the local demo has no OAuth keys.
  const patches = { '/api/email/connect-options': (j) => { for (const o of j.oauth || []) o.available = true; return j; }, ...fixtures };
  await ctx.route(/\/api\//, async (route) => {
    const u = new URL(route.request().url());
    const patch = u.port === String(port) && route.request().method() === 'GET' ? patches[u.pathname] : null;
    if (!patch) return route.fallback();
    const resp = await route.fetch();
    let j; try { j = await resp.json(); } catch { return route.fulfill({ response: resp }); }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(await patch(j, u)) });
  });
  // Block every outside request (phone links, fonts, analytics, live data) unless it is on the allow list.
  await ctx.route(/^https?:\/\/(?!localhost[:/])/, (route) => (allow.some((re) => re.test(route.request().url())) ? route.continue() : route.abort()));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));

  /** Closes tour, checklist and other popovers that would cover the page. */
  async function calm() {
    for (const name of ['Skip tour', 'Dismiss', 'Got it', 'Not now', 'Skip']) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.count()) { try { await b.first().click({ timeout: 800 }); await page.waitForTimeout(250); } catch { /* gone */ } }
    }
  }
  async function go(url, { wait = 700, quiet = true } = {}) {
    await page.goto(url, { waitUntil: 'networkidle' }).catch(async () => { await page.goto(url, { waitUntil: 'load' }); });
    await page.waitForTimeout(wait);
    if (quiet) await calm();
  }
  if (login) {
    const { MAYA } = await import('file:///D:/dispatch/dispatchdesk-tutorials/demo/client.mjs');
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.getByLabel('Email').fill(email || MAYA.email);
    await page.getByLabel('Password').fill(MAYA.password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForURL(/\/app/);
    await page.waitForTimeout(800);
    await calm();
  }

  async function box(loc) {
    if (!loc) return null;
    if (typeof loc.x === 'number') return { x: loc.x, y: loc.y, w: loc.w ?? loc.width, h: loc.h ?? loc.height };
    try { const b = await loc.first().boundingBox({ timeout: 2000 }); return b ? { x: b.x, y: b.y, w: b.width, h: b.height } : null; } catch { return null; }
  }
  const union = (bs) => {
    const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
    return { x: x0, y: y0, w: Math.max(...bs.map((b) => b.x + b.w)) - x0, h: Math.max(...bs.map((b) => b.y + b.h)) - y0 };
  };
  let missing = 0;
  /**
   * Takes one screenshot and records where the orange marks go.
   * marks: [[number, locator | [locators] | {x,y,w,h}, { pad }?], ...]. A list of locators makes one box around all of them.
   *        Use number null for a box without a number.
   * clip:  locator or {x,y,w,h} (CSS px) to crop to; pad adds space around it. Without clip the whole viewport is used.
   * dim:   how much the rest of the picture is darkened (0 to turn it off).
   */
  async function snap(name, { marks = [], clip = null, pad = 16, dim = 0.3, maxw = 1280 } = {}) {
    const vp = page.viewportSize();
    let c = clip ? await box(clip) : null;
    if (clip && !c) { console.log('snap', name, 'CLIP MISSING: whole viewport used'); missing++; }
    let area = { x: 0, y: 0, width: vp.width, height: vp.height };
    if (c) {
      const x = Math.max(0, c.x - pad), y = Math.max(0, c.y - pad);
      area = { x, y, width: Math.min(vp.width, c.x + c.w + pad) - x, height: Math.min(vp.height, c.y + c.h + pad) - y };
    }
    const outMarks = []; const report = [];
    for (const [n, target, opt = {}] of marks) {
      const bs = (await Promise.all((Array.isArray(target) ? target : [target]).map(box))).filter(Boolean);
      if (!bs.length) { report.push(`${n}:MISSING`); missing++; continue; }
      const b = union(bs);
      outMarks.push({ n, x: (b.x - area.x) * DPR, y: (b.y - area.y) * DPR, w: b.w * DPR, h: b.h * DPR, pad: opt.pad });
      report.push(`${n}:ok`);
    }
    await page.screenshot({ path: path.join(out, `${name}.png`), clip: area, animations: 'disabled', caret: 'hide' });
    fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify({ dpr: DPR, dim, maxw, marks: outMarks }, null, 1));
    console.log('snap', name, `${Math.round(area.width)}x${Math.round(area.height)}`, report.join(' '));
  }
  /** The card (bordered surface) around an element. */
  const card = (loc) => loc.locator('xpath=ancestor::*[contains(@class,"border") and contains(@class,"bg-surface")][1]');
  /** Picks an option in the app's custom Select (a button with role=combobox, options with role=option). */
  async function pick(combo, optionName) {
    await combo.click(); await page.waitForTimeout(250);
    await page.getByRole('option', { name: optionName }).first().click(); await page.waitForTimeout(250);
  }
  async function close() { await browser.close(); if (missing) { console.log(`${missing} MISSING mark(s) or clip(s): fix the locators and run again`); process.exitCode = 1; } }
  return { page, ctx, browser, BASE, go, calm, snap, card, pick, box, close };
}
