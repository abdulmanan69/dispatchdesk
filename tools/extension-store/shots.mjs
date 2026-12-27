// Store pictures for DispatchDesk Companion: three 1280x800 screenshots and the 440x280 promo tile.
//
//   node tools/extension-store/shots.mjs
//
// The real popup and call panel pages run in a frame with the chrome.* API and the server stubbed, so no account and
// no real data are involved. Every carrier, number and name is fictional. The clock is fixed on a weekday afternoon.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('D:/dispatch/e2e/package.json');
const { chromium } = require('@playwright/test');
const here = path.dirname(fileURLToPath(import.meta.url));
const ext = path.resolve(here, '../../extension');
const out = path.join(here, 'assets');
fs.mkdirSync(out, { recursive: true });

const SHOTS = {
  zones: { page: 'popup.html', w: 360, h: 640, title: 'Know who you can call right now', text: 'The time in every US time zone and a map of the states. Dim states are outside calling hours.' },
  scan: { page: 'popup.html', w: 360, h: 548, title: 'Call or add a carrier from any page', text: 'Lists the phone, USDOT and MC numbers on the page you are on. Call through your own calling app, or add the carrier from the FMCSA census.' },
  panel: { page: 'sidepanel.html', w: 380, h: 700, title: 'Log the call without leaving the page', text: 'Your call queue in the side panel: local time, script, outcome keys, notes and follow-up.' },
};

const frame = (k) => {
  const s = SHOTS[k];
  return `<!doctype html><meta charset="utf-8"><title>${k}</title><style>
  html,body{margin:0;height:100%}
  body{display:flex;align-items:center;gap:72px;padding:0 88px;box-sizing:border-box;background:#f4f4f5;color:#171717;font:18px/1.5 "IBM Plex Sans",system-ui,"Segoe UI",sans-serif}
  .copy{flex:1}
  .brand{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:500;color:#525252}
  .mark{width:18px;height:18px;border-radius:5px;background:#0f7d73}
  h1{margin:20px 0 14px;font-size:44px;line-height:1.12;font-weight:500;letter-spacing:-0.02em}
  p{margin:0;color:#525252;max-width:30em}
  .shell{flex-shrink:0;border-radius:14px;overflow:hidden;background:#fff;border:1px solid rgba(23,23,23,.12);box-shadow:0 24px 60px rgba(23,23,23,.14)}
  iframe{display:block;border:0;width:${s.w}px;height:${s.h}px}
  </style><div class="copy"><div class="brand"><span class="mark"></span>DispatchDesk Companion</div><h1>${s.title}</h1><p>${s.text}</p></div>
  <div class="shell"><iframe src="/${s.page}?shot=${k}"></iframe></div>`;
};

const tile = `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;height:100%}
  body{display:flex;flex-direction:column;justify-content:center;padding:0 36px;box-sizing:border-box;background:#0f7d73;color:#fff;font:16px/1.4 "IBM Plex Sans",system-ui,"Segoe UI",sans-serif}
  .brand{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:500;opacity:.9}
  .mark{width:16px;height:16px;border-radius:4px;background:#fff}
  h1{margin:14px 0 0;font-size:30px;line-height:1.15;font-weight:500;letter-spacing:-0.01em}
  </style><div class="brand"><span class="mark"></span>DispatchDesk Companion</div><h1>Call carriers from any web page</h1>`;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/frame/')) { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(frame(url.pathname.slice(7))); }
  if (url.pathname === '/tile') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(tile); }
  const file = path.join(ext, path.normalize(url.pathname).replace(/^[\\/]+/, ''));
  if (!file.startsWith(ext) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

/** Runs in every frame before its scripts: a small chrome.* and a fictional server. */
function stub() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  const carrier = { id: 'c1', companyName: 'Red Cedar Freight LLC', mcNumber: '814552', dotNumber: '3120457', city: 'Tulsa', state: 'OK', phone: '9185550142', email: 'dispatch@redcedarfreight.test' };
  const store = { showZoneMap: shot === 'zones', appUrl: location.origin, token: 't' };
  const pick = (k) => { const ks = typeof k === 'string' ? [k] : k; return Object.fromEntries(ks.filter((x) => x in store).map((x) => [x, store[x]])); };
  const ev = { addListener() {} };
  window.chrome = {
    storage: { local: { get: async (k) => pick(k), set: async (o) => Object.assign(store, o) }, session: { get: async () => ({}), set: async () => {}, onChanged: ev }, onChanged: ev },
    runtime: { getURL: (p) => `/${p}`, openOptionsPage() {}, sendMessage: async () => ({}), onMessage: ev },
    tabs: { query: async () => [{ id: 1, url: 'https://carriers.example/red-cedar-freight' }], create() {} },
    windows: { getCurrent: async () => ({ id: 1 }) }, sidePanel: { open: async () => {} },
    scripting: { executeScript: async () => [{ result: shot === 'scan' ? { phones: ['9185550142'], dots: ['3120457'], mcs: ['814552'], title: '', url: '' } : { phones: [], dots: [], mcs: [], title: '', url: '' } }] },
  };
  const data = {
    '/api/auth/me': { user: { name: 'Maya Chen' } },
    '/api/prospecting/queue': { items: [{ carrier, followUp: { note: 'Asked for a call back after 2 PM' } }, { carrier: { ...carrier, id: 'c2' } }, { carrier: { ...carrier, id: 'c3' } }] },
    '/api/call-scripts': { items: [{ body: 'Hi, this is {{my_name}} with Northline Dispatch. Am I speaking with the owner of {{company}}?\n\nWe keep trucks out of {{city}} loaded on the lanes you want, and you approve every load before we book it.' }] },
    '/api/email/templates': { items: [{ id: 't1', name: 'Intro and rate sheet' }] },
  };
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const p = new URL(String(u), location.origin).pathname;
    if (p in data) return new Response(JSON.stringify(data[p]), { headers: { 'content-type': 'application/json' } });
    if (p.startsWith('/api/')) return new Response('{}', { headers: { 'content-type': 'application/json' } });
    return real(u, o);
  };
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
await ctx.addInitScript(stub);
const page = await ctx.newPage();
// Tuesday afternoon, US Eastern: most zones are inside calling hours.
await page.clock.setFixedTime(new Date('2027-01-12T19:40:00Z'));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

for (const k of Object.keys(SHOTS)) {
  await page.goto(`${base}/frame/${k}`);
  const f = page.frameLocator('iframe');
  if (k === 'zones') await f.getByRole('button', { name: /^Texas/ }).click();
  if (k === 'scan') await f.getByText('MC 814552').waitFor();
  if (k === 'panel') { await f.getByRole('link', { name: 'Red Cedar Freight LLC' }).waitFor(); await f.getByRole('radio', { name: /^Interested/ }).click(); }
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, `screenshot-${k}.png`) });
}
await page.setViewportSize({ width: 440, height: 280 });
await page.goto(`${base}/tile`);
await page.screenshot({ path: path.join(out, 'promo-tile-440x280.png') });

await browser.close();
server.close();
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : `ok: ${fs.readdirSync(out).join(', ')}`);
