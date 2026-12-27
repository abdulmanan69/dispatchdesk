// Shared setup for the salesA Help Center capture scripts (Pipeline, Prospecting, Power dialer, Call scripts, Sequences, Follow-ups).
//   node tools/help-shots/articles/<slug>.mjs <port> <raw out dir> <copy.db>
// Each script first resets the demo COPY to a known state (_salesA-prep.mjs), then takes its pictures.
// No real call, text or email leaves the machine: lib.mjs blocks every outside request, and tel:/sms: links are cancelled here.
import { execFileSync } from 'node:child_process';
import { open } from '../lib.mjs';

export async function start({ scripts = true, fixtures = {}, dock = false, ...rest } = {}) {
  const [port, out, db] = process.argv.slice(2);
  if (!port || !out || !db) { console.error('usage: <slug>.mjs <port> <raw out dir> <copy.db>'); process.exit(1); }
  const first = execFileSync('node', ['D:/dispatch/tools/help-shots/articles/_salesA-prep.mjs', db, ...(scripts ? ['scripts'] : [])], { encoding: 'utf8' }).trim().split('\n')[0];
  console.log(first);
  // The prep picks a zone where it is mid-morning on a weekday (calling hours); the browser uses the same zone.
  const [, timezoneId = 'America/Chicago', east = ''] = /^ZONE (\S+) EAST (\S+)/.exec(first) || [];
  const zlabel = (z) => z.replace('Etc/', '').replace(/([+-])(\d+)/, (m, sg, n) => (sg === '-' ? '+' : '-') + n);
  const s = await open({ port: Number(port), out, fixtures, timezoneId, ...rest });
  const { page, ctx } = s;
  if (/ WEEKEND /.test(first)) await weekday(ctx, Number(port), fixtures);
  // Never hand a phone, text or mail link to the operating system, and close any tab a call link opens.
  await page.route(/^(tel|sms|mailto|callto|sip|zoomphonecall):/i, (r) => r.abort()).catch(() => {});
  ctx.on('page', (p) => { if (p !== page) p.close().catch(() => {}); });
  await page.addInitScript(() => { window.open = () => ({ closed: false, close() {}, opener: null }); });
  // The floating AI and Map buttons can cover cropped cards.
  // (start({ dock: true }) keeps them, for pictures that show the call button and the call panel.)
  if (!dock) {
    await page.addInitScript(() => { const add = () => { const st = document.createElement('style'); st.textContent = '[data-tour=dock]{display:none!important}'; document.documentElement.appendChild(st); }; if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add); });
    await page.addStyleTag({ content: '[data-tour=dock]{display:none!important}' }).catch(() => {});
  }
  const main = page.locator('main');
  const size = (width, height) => page.setViewportSize({ width, height }).then(() => page.waitForTimeout(350));
  const wait = (ms = 500) => page.waitForTimeout(ms);
  /** The card (bordered surface) whose title is `title`. */
  const cardOf = (title) => s.card(main.getByText(title, { exact: true }).first());
  const toast = () => page.locator('div.fixed[aria-live="polite"] > *').last();
  /** The box of a locator (or of several), stretched to the left, so the number circle sits beside the text and not on it. */
  const leftOf = async (loc, dx = 18) => {
    const bs = (await Promise.all([].concat(loc).map((l) => s.box(l)))).filter(Boolean);
    if (!bs.length) return null;
    const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
    const x1 = Math.max(...bs.map((b) => b.x + b.w)), y1 = Math.max(...bs.map((b) => b.y + b.h));
    return { x: x0 - dx, y: y0, w: x1 - x0 + dx, h: y1 - y0 };
  };
  // The stand-in zones print as "GMT+9": show the zone names they stand in for (CST and EST) in the pictures.
  const names = [[zlabel(east), 'EST'], [zlabel(timezoneId), 'CST'], [east.replace('Etc/', ''), 'New York'], [timezoneId.replace('Etc/', ''), 'Chicago']];
  const fixZones = () => page.evaluate((names) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) for (const [a, b] of names) if (n.nodeValue.includes(a)) n.nodeValue = n.nodeValue.split(a).join(b);
  }, names).catch(() => {});
  // The four clocks at the foot of the left menu show the real US zones; the carriers are in the stand-in zones.
  // Show the same moment there (CT = the stand-in zone, PT two hours behind, MT one, ET one ahead).
  const fixClocks = () => page.evaluate((zone) => {
    const cells = document.querySelectorAll('[data-tour="clocks"] > div');
    [-2, -1, 0, 1].forEach((off, i) => {
      const el = cells[i]?.children[1]; if (!el) return;
      const p = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(Date.now() + off * 3600e3));
      const [, time, ap] = /^(\S+)\s*(AM|PM)$/i.exec(p) || [];
      if (!time) return;
      if (el.firstChild?.nodeType === 3) el.firstChild.nodeValue = time;
      const sp = el.querySelector('span'); if (sp) sp.textContent = ap.toLowerCase();
    });
  }, timezoneId).catch(() => {});
  const snap = async (...a) => { await fixZones(); await fixClocks(); return s.snap(...a); };
  // The Dial order list in the left menu holds a native select whose hidden options also have role=option:
  // pick only from the open list of the app's own Select.
  const pick = async (combo, optionName) => {
    await combo.click(); await page.waitForTimeout(250);
    await page.getByRole('listbox').getByRole('option', { name: optionName }).first().click(); await page.waitForTimeout(250);
  };
  return { ...s, pick, snap, main, size, wait, cardOf, toast, leftOf };
}
/** A fictional connected mailbox, for screens that only show their send form when one exists (nothing is ever sent). */
export const MAILBOX = { '/api/email/accounts': (j) => ({ ...j, items: [{ id: 'demo-mailbox', fromEmail: 'maya@northline-dispatch.test', fromName: 'Maya Brooks', status: 'connected', isDefault: true, provider: 'microsoft', sentToday: 0, dailyLimit: 150, cooldownSeconds: 45 }] }) };

/**
 * Capture run on a Saturday or Sunday. The app allows calls on weekdays only, so every screen would say "Weekend locally".
 * The pictures must show a normal working day, so for the capture browser only:
 *  - the client's calling-hours rule is read as if weekends were allowed (one flag in the served script),
 *  - the callWindow the local API sends is worked out from the local hour alone, with Mon as the weekday,
 *  - a call start is sent with force, so the local server does not answer "outside hours".
 * Nothing is changed in the app or in the demo data. On a weekday none of this runs.
 */
async function weekday(ctx, port, fixtures) {
  const rec = (h) => (h < 8 ? [false, 'Too early locally — best window starts 8 AM.'] : h >= 19 ? [false, 'After hours locally — call tomorrow 8–11 AM.']
    : h < 11 ? [true, 'Prime window (8–11 AM): owner-operators are planning the day.'] : h < 14 ? [true, 'Good window — keep calls short around lunch.']
      : h < 17 ? [true, 'Good window — afternoon follow-ups.'] : [true, 'Late — OK for callbacks you already scheduled.']);
  const fix = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(fix); return; }
    const w = o.callWindow;
    if (w && typeof w === 'object' && w.localTime && /^(Sat|Sun)$/.test(w.localWeekday || '')) { const [callable, recommendation] = rec(Number(w.localTime.slice(0, 2))); Object.assign(w, { callable, recommendation, localWeekday: 'Mon' }); }
    for (const v of Object.values(o)) fix(v);
    if (o.stats && Array.isArray(o.items) && 'callableNow' in o.stats) o.stats.callableNow = o.items.filter((i) => i.callWindow?.callable).length;
  };
  const patches = { '/api/email/connect-options': (j) => { for (const o of j.oauth || []) o.available = true; return j; }, ...fixtures };
  await ctx.route(/\/api\//, async (route) => {
    const req = route.request(); const u = new URL(req.url());
    if (u.port !== String(port)) return route.fallback();
    if (req.method() === 'POST' && /^\/api\/telephony\//.test(u.pathname)) {
      let b; try { b = JSON.parse(req.postData() || ''); } catch { return route.fallback(); }
      if (b && (b.carrierId || b.phone) && !('force' in b)) return route.continue({ postData: JSON.stringify({ ...b, force: true }) });
      return route.fallback();
    }
    if (req.method() !== 'GET') return route.fallback();
    let resp; try { resp = await route.fetch(); } catch { try { resp = await route.fetch(); } catch { return route.fallback().catch(() => {}); } }
    let j; try { j = await resp.json(); } catch { return route.fulfill({ response: resp }); }
    if (patches[u.pathname]) j = await patches[u.pathname](j, u);
    fix(j);
    return route.fulfill({ status: resp.status(), contentType: 'application/json', body: JSON.stringify(j) });
  });
  await ctx.route(/\/assets\/[^/]*\.js$/, async (route) => {
    let resp; try { resp = await route.fetch(); } catch { try { resp = await route.fetch(); } catch { return route.fallback().catch(() => {}); } }
    const text = await resp.text();
    if (!text.includes('start:8,end:19,weekends:!1')) return route.fulfill({ status: resp.status(), contentType: 'text/javascript', body: text });
    return route.fulfill({ status: resp.status(), contentType: 'text/javascript', body: text.replace('start:8,end:19,weekends:!1', 'start:8,end:19,weekends:!0') });
  });
}
