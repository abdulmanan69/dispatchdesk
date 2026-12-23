// Shared setup for the salesA Help Center capture scripts (Pipeline, Prospecting, Power dialer, Call scripts, Sequences, Follow-ups).
//   node tools/help-shots/articles/<slug>.mjs <port> <raw out dir> <copy.db>
// Each script first resets the demo COPY to a known state (_salesA-prep.mjs), then takes its pictures.
// No real call, text or email leaves the machine: lib.mjs blocks every outside request, and tel:/sms: links are cancelled here.
import { execFileSync } from 'node:child_process';
import { open } from '../lib.mjs';

export async function start({ scripts = true, fixtures = {}, ...rest } = {}) {
  const [port, out, db] = process.argv.slice(2);
  if (!port || !out || !db) { console.error('usage: <slug>.mjs <port> <raw out dir> <copy.db>'); process.exit(1); }
  const first = execFileSync('node', ['D:/dispatch/tools/help-shots/articles/_salesA-prep.mjs', db, ...(scripts ? ['scripts'] : [])], { encoding: 'utf8' }).trim().split('\n')[0];
  console.log(first);
  // The prep picks a zone where it is mid-morning on a weekday (calling hours); the browser uses the same zone.
  const [, timezoneId = 'America/Chicago', east = ''] = /^ZONE (\S+) EAST (\S+)/.exec(first) || [];
  const zlabel = (z) => z.replace('Etc/', '').replace(/([+-])(\d+)/, (m, sg, n) => (sg === '-' ? '+' : '-') + n);
  const s = await open({ port: Number(port), out, fixtures, timezoneId, ...rest });
  const { page, ctx } = s;
  // Never hand a phone, text or mail link to the operating system, and close any tab a call link opens.
  await page.route(/^(tel|sms|mailto|callto|sip|zoomphonecall):/i, (r) => r.abort()).catch(() => {});
  ctx.on('page', (p) => { if (p !== page) p.close().catch(() => {}); });
  await page.addInitScript(() => { window.open = () => ({ closed: false, close() {}, opener: null }); });
  // The floating AI and Map buttons can cover cropped cards.
  await page.addInitScript(() => { const add = () => { const st = document.createElement('style'); st.textContent = '[data-tour=dock]{display:none!important}'; document.documentElement.appendChild(st); }; if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add); });
  await page.addStyleTag({ content: '[data-tour=dock]{display:none!important}' }).catch(() => {});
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
  const snap = async (...a) => { await fixZones(); return s.snap(...a); };
  return { ...s, snap, main, size, wait, cardOf, toast, leftOf };
}
/** A fictional connected mailbox, for screens that only show their send form when one exists (nothing is ever sent). */
export const MAILBOX = { '/api/email/accounts': (j) => ({ ...j, items: [{ id: 'demo-mailbox', fromEmail: 'maya@northline-dispatch.test', fromName: 'Maya Brooks', status: 'connected', isDefault: true, provider: 'microsoft', sentToday: 0, dailyLimit: 150, cooldownSeconds: 45 }] }) };
