// Shared by the Fleet map help-article capture scripts (batch dispatchB).
// - openFleet(): lib.mjs open() with map tiles allowed and every outside-data answer replaced by a fictional fixture in
//   the exact shape the server returns (routing, place search, weather, diesel, legal ETA, empty-mile routes, parking).
//   The fixtures answer in the browser, so the local server never asks an outside service.
// - seed(): puts the b07 demo copy back to "right now" (see _dispatchB-seed.mjs).
// - phone(): a second browser window shaped like a phone, for the driver page and the broker page.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { open } from '../lib.mjs';
import { ROADS, PLACES, roadBetween, miles as milesBetween, lineMiles } from './_dispatchB-roads.mjs';

export { ROADS, PLACES };
export const TILES = [/^https:\/\/tiles\.openfreemap\.org\//];
const HERE = import.meta.dirname;
const DPR = 2;

export function dbFor(out) { return path.resolve(out, '../../demo/b07/demo.db'); }
export function seed(out, ...flags) {
  const r = spawnSync(process.execPath, [path.join(HERE, '_dispatchB-seed.mjs'), dbFor(out), ...flags], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('seed failed: ' + (r.stderr || r.stdout));
  console.log(r.stdout.trim().split('\n').pop().slice(0, 110));
}

// ---------------------------------------------------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------------------------------------------------
const ATTR = { osrm: '© OpenStreetMap contributors, routing by OSRM', photon: '© OpenStreetMap contributors, search by Photon' };
const place = (p, label) => ({ label: label || `${p.city}, ${p.state}`, city: p.city, state: p.state, lat: p.lat, lng: p.lng, precision: 'city', source: 'photon' });
const GEO = [
  place(PLACES.okc), place({ city: 'Oklahoma City', state: 'OK', lat: 35.3959, lng: -97.5964 }, 'Oklahoma City (Southwest), OK'),
  place(PLACES.dallas), place({ city: 'Dallas', state: 'GA', lat: 33.9237, lng: -84.8407 }),
  place(PLACES.oxford), place({ city: 'Oxford', state: 'MS', lat: 34.3665, lng: -89.5192 }),
  place(PLACES.littleRock), place(PLACES.memphis), place(PLACES.tulsa), place(PLACES.macon), place(PLACES.atlanta), place(PLACES.waco),
  place({ city: 'Temple', state: 'TX', lat: 31.0982, lng: -97.3428 }),
];
function geocode(q) {
  const s = q.toLowerCase().replace(/[^a-z ]/g, ' ').trim().split(/\s+/)[0] || '';
  const items = GEO.filter((g) => g.label.toLowerCase().startsWith(s) || g.city.toLowerCase().split(' ').some((w) => w.startsWith(s)));
  return { items: items.slice(0, 6), source: 'photon', attribution: ATTR.photon };
}
function routeAnswer(from, to) {
  const r = roadBetween(from, to);
  if (r) return { miles: r.miles, minutes: r.minutes, durationHours: Math.round((r.minutes / 60) * 100) / 100, source: 'OSRM', estimate: false, attribution: ATTR.osrm, geometry: r.points };
  const mi = Math.round(milesBetween([from.lng, from.lat], [to.lng, to.lat]) * 1.15);
  return { miles: mi, minutes: Math.round(mi / 58 * 60), durationHours: Math.round((mi / 58) * 100) / 100, source: 'OSRM', estimate: false, attribution: ATTR.osrm, geometry: [[from.lng, from.lat], [to.lng, to.lat]] };
}
/** Fictional weather: mild and dry in most places, fog with an advisory in east Texas, rain with a flood watch in Georgia. */
function weather(lat, lng) {
  const observedAt = new Date(Math.floor(Date.now() / 900000) * 900000).toISOString();
  const expires = new Date(Math.ceil(Date.now() / 3600000) * 3600000 + 5 * 3600000).toISOString();
  let current = { tempF: 52, windMph: 8, gustMph: 14, precipIn: 0, code: 2, description: 'Partly cloudy', observedAt };
  let alerts = [];
  if (lng < -94.5 && lng > -96 && lat > 31.8 && lat < 33.2) {
    current = { tempF: 44, windMph: 4, gustMph: 7, precipIn: 0, code: 45, description: 'Fog', observedAt };
    alerts = [{ id: 'demo-fog-1', event: 'Dense Fog Advisory', severity: 'Moderate', urgency: 'Expected', headline: 'Dense Fog Advisory until this evening', areaDesc: 'Smith; Gregg; Van Zandt', expires, sender: 'NWS Shreveport LA' }];
  } else if (lng > -84.2 && lat < 33.2 && lat > 30) {
    current = { tempF: 58, windMph: 13, gustMph: 24, precipIn: 0.12, code: 63, description: 'Rain', observedAt };
    alerts = [{ id: 'demo-flood-1', event: 'Flood Watch', severity: 'Moderate', urgency: 'Future', headline: 'Flood Watch through late tonight', areaDesc: 'Bibb; Laurens; Chatham', expires, sender: 'NWS Peachtree City GA' }];
  } else if (lat > 35) {
    current = { tempF: 39, windMph: 17, gustMph: 28, precipIn: 0, code: 3, description: 'Overcast', observedAt };
  }
  return { lat, lng, current, alerts, source: 'Open-Meteo, National Weather Service', attribution: 'Weather data by Open-Meteo.com; alerts from the National Weather Service', errors: [] };
}
const DIESEL = { configured: true, price: 3.612, change: -0.021, period: '2026-12-21', region: 'R30', regionLabel: 'Gulf Coast', source: 'EIA', sourceUrl: 'https://www.eia.gov/petroleum/gasdiesel/' };

/** Fictional parking places (not real businesses): a row along I-20 in east Texas and a scatter across the south. */
function parkingFile() {
  const along = (road, items) => items.map(([f, kind, name, flags, spaces, off = 0.012]) => {
    const pts = road.points; const i = Math.min(pts.length - 1, Math.round(f * (pts.length - 1)));
    const row = [Math.round((pts[i][0] + off) * 1e4) / 1e4, Math.round((pts[i][1] + off * 0.8) * 1e4) / 1e4, kind, name];
    if (flags != null || spaces != null) row.push(flags || 0); if (spaces != null) row.push(spaces);
    return row;
  });
  const points = [
    ...along(ROADS.shreveportDallas, [
      [0.08, 2, 'Caddo Line Rest Area', 5, 22, 0.006], [0.2, 1, 'Sabine Pines Travel Plaza', 7, 85], [0.33, 3, 'Gregg County Truck Lot', 8, 40, -0.02],
      [0.56, 1, 'Piney Ridge Truck Stop', 7, 110, 0.015], [0.63, 2, 'Van Hollow Rest Area', 5, 18, -0.008], [0.7, 3, 'Canton Trade Days Truck Parking', 0, 60, 0.03],
      [0.78, 1, 'Cedar Gap Travel Center', 3, 75, -0.015], [0.86, 3, 'Kaufman Road Truck Parking', 9, 35, 0.02], [0.93, 1, 'East Fork Fuel and Parking', 7, 50, -0.012],
    ]),
    ...along(ROADS.jacksonAtlanta, [[0.1, 1, 'Pearl Crossing Truck Stop', 7, 60], [0.3, 2, 'Lauderdale Rest Area', 5, 20], [0.5, 1, 'Black Warrior Travel Plaza', 7, 90], [0.52, 3, 'Riverbend Truck Lot', 0, 25, -0.02], [0.7, 2, 'Coosa Valley Rest Area', 5, 16], [0.8, 1, 'Cheaha Truck Stop', 3, 45], [0.93, 1, 'Sweetwater Travel Center', 7, 70]]),
    ...along(ROADS.consolidated, [[0.12, 1, 'Twiggs Pine Truck Stop', 3, 40], [0.3, 2, 'Oconee Rest Area', 5, 14], [0.45, 1, 'Metter Junction Travel Plaza', 7, 65], [0.62, 3, 'Port Road Truck Parking', 8, 120], [0.8, 2, 'Marsh View Rest Area', 5, 24], [0.92, 1, 'Kings Bay Travel Center', 7, 80]]),
    ...along(ROADS.okcDallas, [[0.2, 1, 'Washita Travel Plaza', 7, 55], [0.45, 2, 'Arbuckle Rest Area', 5, 20], [0.7, 1, 'Red River Station Truck Stop', 7, 95], [0.9, 3, 'Lakeside Truck Lot', 8, 30]]),
    ...along(ROADS.littleRockMemphis, [[0.3, 1, 'Prairie County Truck Stop', 3, 50], [0.6, 2, 'Crowley Ridge Rest Area', 5, 18], [0.9, 1, 'Delta Bridge Travel Center', 7, 140]]),
    ...along(ROADS.maconJacksonville, [[0.3, 1, 'Peach Belt Travel Plaza', 7, 70], [0.55, 2, 'Withlacoochee Rest Area', 5, 22], [0.85, 1, 'Baker Pines Truck Stop', 3, 45]]),
    ...along(ROADS.tulsaOkc, [[0.5, 1, 'Turnpike Midway Plaza', 7, 60]]),
  ];
  return { version: 1, generatedAt: '2026-12-01T00:00:00.000Z', source: '© OpenStreetMap contributors (ODbL)', license: 'https://www.openstreetmap.org/copyright', kinds: ['', 'truck_stop', 'rest_area', 'truck_parking'], flags: { open24h: 1, showers: 2, toilets: 4, paid: 8 }, points };
}

/**
 * Legal ETA (POST /api/plan-eta), worked out by the server's own code in this process, so every number and sentence is
 * what the app really gives. The one thing replaced is the road lookup: fetch() here answers the router's question
 * from the fictional road lines and refuses everything else, so nothing leaves this machine.
 */
let planEtaFn = null;
async function planEtaAnswer(out, body) {
  if (!planEtaFn) {
    const { encodePolyline } = await import('file:///D:/dispatch/server/src/services/fleet/polyline.js');
    globalThis.fetch = async (url) => {
      const m = /router\.project-osrm\.org\/route\/v1\/driving\/(-?[\d.]+),(-?[\d.]+);(-?[\d.]+),(-?[\d.]+)/.exec(String(url));
      if (!m) throw new Error('outside requests are blocked in help-shot scripts');
      const r = routeAnswer({ lng: Number(m[1]), lat: Number(m[2]) }, { lng: Number(m[3]), lat: Number(m[4]) });
      const payload = { code: 'Ok', routes: [{ distance: r.miles * 1609.344, duration: r.minutes * 60, geometry: encodePolyline(r.geometry) }] };
      return { ok: true, status: 200, json: async () => payload };
    };
    process.env.DATABASE_URL = 'file:' + dbFor(out);
    process.chdir('D:/dispatch/server');
    const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
    const { planEta } = await import('file:///D:/dispatch/server/src/services/fleet/planEta.js');
    const { MAYA } = await import('file:///D:/dispatch/dispatchdesk-tutorials/demo/client.mjs');
    const user = await prisma.user.findUniqueOrThrow({ where: { email: MAYA.email } });
    planEtaFn = (input) => planEta(user, input, { load: null });
  }
  return planEtaFn(body);
}

// "Loads out of ..." in an empty truck's panel reads the workspace's own past loads; the server adds FMCSA census counts
// (an outside request), so the answer is given here in the server's shape, from fictional past loads.
const RELOAD = {
  state: 'OK', city: 'Tulsa', days: 365, loadsConsidered: 3, customerLanes: [], fmcsa: null,
  brokers: [{ broker: { id: 'demo-broker', companyName: 'Lone Star Freight Brokerage', contactName: 'Carla Jennings', phone: null, email: null, daysToPay: 28, paymentTerms: null }, loads: 2, cityLoads: 1, lastLoadAt: '2026-12-09T15:00:00Z', lastRateCents: 82000, lastRpm: 3.15, avgRpm: 2.98, topDestinations: ['Dallas, TX', 'Wichita, KS'] }],
  lanes: [{ destState: 'TX', loads: 2, avgRpm: 3.02, lastLoadAt: '2026-12-09T15:00:00Z', topCities: ['Dallas', 'Fort Worth'] }, { destState: 'KS', loads: 1, avgRpm: 2.71, lastLoadAt: '2026-11-20T15:00:00Z', topCities: ['Wichita'] }],
};

const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
const pt = (s) => { const [lat, lng] = String(s || '').split(',').map(Number); return { lat, lng }; };

/** Installs the fixtures on a browser context. `extra` adds or replaces handlers: { 'METHOD /api/path': (url, request) => body }. */
export async function fixtures(ctx, port, extra = {}, out = null) {
  const table = {
    'POST /api/plan-eta': (u, req) => planEtaAnswer(out, req.postDataJSON()),
    'GET /api/market/geocode': (u) => geocode(u.searchParams.get('q') || ''),
    'GET /api/market/route': (u) => routeAnswer(pt(u.searchParams.get('from')), pt(u.searchParams.get('to'))),
    'GET /api/market/weather': (u) => weather(Number(u.searchParams.get('lat')), Number(u.searchParams.get('lng'))),
    'GET /api/market/diesel': () => DIESEL,
    'GET /api/fleet/deadhead': (u) => deadheads(u, ctx),
    'GET /data/truck-parking.json': () => parkingFile(),
    'GET /api/truck-posts/reload-ideas': () => RELOAD,
    ...extra,
  };
  await ctx.route(new RegExp(`^http://localhost:${port}/(api|data)/`), async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const h = table[`${req.method()} ${u.pathname}`];
    if (!h) return route.fallback();
    const body = await h(u, req, route);
    if (body === undefined) return route.fallback();
    return json(route, body);
  });
}

// Empty miles from a truck to its next pickup: only the Tulsa truck's run to Oklahoma City is a road line here; a
// truck that already sits at its pickup has none.
const trucksById = new Map();
export function rememberTrucks(list) { for (const t of list) trucksById.set(t.id, t); }
async function deadheads(u) {
  const { encodePolyline } = await import('file:///D:/dispatch/server/src/services/fleet/polyline.js');
  const items = [];
  for (const pair of (u.searchParams.get('pairs') || '').split(',').filter(Boolean)) {
    const [carrierId, loadId] = pair.split(':');
    const t = trucksById.get(carrierId);
    const trip = t && [t.currentTrip, t.nextTrip, ...(t.trips || [])].filter(Boolean).find((x) => x.id === loadId);
    if (!t?.location?.lat || !trip?.origin?.lat) continue;
    const from = { lat: t.location.lat, lng: t.location.lng }; const to = { lat: trip.origin.lat, lng: trip.origin.lng };
    if (milesBetween([from.lng, from.lat], [to.lng, to.lat]) < 1) { items.push({ carrierId, loadId, geometry: null, miles: 0, minutes: 0, source: 'osrm', estimate: false, pending: false }); continue; }
    const r = routeAnswer(from, to);
    items.push({ carrierId, loadId, geometry: encodePolyline(r.geometry), miles: r.miles, minutes: r.minutes, source: 'osrm', estimate: false, pending: false });
  }
  return { items };
}

// ---------------------------------------------------------------------------------------------------------------------
// Browser helpers
// ---------------------------------------------------------------------------------------------------------------------
export async function openFleet({ port, out, viewport = { width: 1360, height: 900 }, extra = {} }) {
  const s = await open({ port, out, allow: TILES, viewport });
  await fixtures(s.ctx, port, extra, out);
  // Remember the trucks of each fleet answer, for the empty-mile fixture and for placing marks on the map.
  s.page.on('response', async (resp) => {
    try {
      const u = new URL(resp.url());
      if (u.pathname === '/api/fleet' && resp.status() === 200) { const j = await resp.json(); rememberTrucks(j.trucks || []); s.fleet = j; }
    } catch { /* not JSON */ }
  });
  /** Waits until the map has drawn: tiles loaded and nothing moving. */
  s.settle = async (ms = 2200) => {
    await s.page.waitForLoadState('networkidle').catch(() => {});
    await s.page.waitForTimeout(ms);
    await s.page.waitForLoadState('networkidle').catch(() => {});
    await s.page.waitForTimeout(400);
  };
  /** Hides the floating AI and Map buttons (they cover the corner of cropped cards). Call after each page load. */
  s.hideFloats = async () => {
    await s.page.evaluate(() => {
      for (const b of document.querySelectorAll('button, a')) {
        const t = (b.textContent || '').trim();
        if (t !== 'AI' && t !== 'Map') continue;
        let el = b;
        while (el && el !== document.body && getComputedStyle(el).position !== 'fixed') el = el.parentElement;
        if (el && el !== document.body) el.style.display = 'none';
      }
    });
  };
  s.panel = s.page.locator('.dd-enter.absolute.left-3').first();
  s.drawer = s.page.locator('.dd-enter.absolute.right-3').first();
  s.toolbar = s.page.locator('div.absolute.left-3.top-3').first();
  s.mapBox = s.page.locator('.maplibregl-map').first();
  s.layer = (name) => s.toolbar.getByRole('button', { name, exact: true });
  s.pin = (name) => s.page.locator(`.fleet-pin[aria-label^="${name}"]`).first();
  s.aside = s.page.locator('aside').filter({ has: s.page.getByLabel('Search trucks') });
  s.row = (name) => s.aside.locator('li').filter({ hasText: name }).first(); // the left menu is an aside too (its Dial order list names the same carriers)
  /** Screen box around a map point, worked out from two truck pins whose coordinates are known. */
  s.at = async (lat, lng, size = 34) => {
    const refs = [];
    for (const t of trucksById.values()) {
      if (t.location?.lat == null) continue;
      const b = await s.page.locator(`.fleet-pin[aria-label^="${t.companyName}"] .fleet-pin__body`).first().boundingBox({ timeout: 300 }).catch(() => null);
      if (b) refs.push({ x: b.x + b.width / 2, y: b.y + b.height / 2, mx: t.location.lng, my: merc(t.location.lat) });
    }
    if (refs.length < 2) throw new Error('need two visible truck pins to place a map mark');
    let a = refs[0], b = refs[1], far = 0;
    for (const p of refs) for (const r of refs) { const d = Math.hypot(p.x - r.x, p.y - r.y); if (d > far) { far = d; a = p; b = r; } }
    const k = Math.hypot(b.x - a.x, b.y - a.y) / Math.hypot(b.mx - a.mx, b.my - a.my); // px per degree (Mercator)
    const x = a.x + (lng - a.mx) * k; const y = a.y - (merc(lat) - a.my) * k;
    return { x: x - size / 2, y: y - size / 2, w: size, h: size };
  };
  return s;
}
const merc = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;

/**
 * A phone-shaped window on the same browser (lib.mjs open() has no option for a phone's user agent, touch or location).
 * Returns { page, ctx, snap } with the same snap() options as lib.mjs.
 */
export async function phone(s, { port, out, at = null, viewport = { width: 390, height: 844 } }) {
  const ctx = await s.browser.newContext({
    viewport, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, colorScheme: 'light', timezoneId: 'America/Chicago', locale: 'en-US', serviceWorkers: 'block',
    baseURL: `http://localhost:${port}`,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    ...(at ? { geolocation: { latitude: at.lat, longitude: at.lng, accuracy: 8 }, permissions: ['geolocation'] } : {}),
  });
  await ctx.addInitScript(() => { try { localStorage.setItem('dd_theme', 'light'); } catch { /* private mode */ } });
  await ctx.route(/^https?:\/\/(?!localhost[:/])/, (route) => (TILES.some((re) => re.test(route.request().url())) ? route.continue() : route.abort()));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('[phone pageerror]', e.message));
  const box = async (loc) => {
    if (!loc) return null;
    if (typeof loc.x === 'number') return { x: loc.x, y: loc.y, w: loc.w, h: loc.h };
    try { const b = await loc.first().boundingBox({ timeout: 2000 }); return b ? { x: b.x, y: b.y, w: b.width, h: b.height } : null; } catch { return null; }
  };
  /** Same file format as lib.mjs snap(). full: true takes the whole page, not only the screen. */
  async function snap(name, { marks = [], dim = 0.3, maxw = 640, full = false, from = null, to = null } = {}) {
    const outMarks = []; const report = [];
    // from / to: locators; the picture is the full-width strip of the page from the top of `from` to the bottom of `to`.
    if (from || to) full = true;
    if (full) await page.evaluate(() => window.scrollTo(0, 0));
    const scroll = { x: 0, y: 0 };
    let strip = null;
    if (from || to) {
      const a = from ? await box(from) : { y: 0, h: 0 }; const b = to ? await box(to) : null;
      const size = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      const y0 = Math.max(0, a.y - 14); const y1 = b ? Math.min(size.h, b.y + b.h + 14) : size.h;
      strip = { x: 0, y: y0, width: size.w, height: y1 - y0 };
      scroll.y = -y0;
    }
    for (const [n, target, opt = {}] of marks) {
      const bs = (await Promise.all((Array.isArray(target) ? target : [target]).map(box))).filter(Boolean);
      if (!bs.length) { report.push(`${n}:MISSING`); process.exitCode = 1; continue; }
      const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
      const b = { x: x0, y: y0, w: Math.max(...bs.map((q) => q.x + q.w)) - x0, h: Math.max(...bs.map((q) => q.y + q.h)) - y0 };
      outMarks.push({ n, x: (b.x + scroll.x) * DPR, y: (b.y + scroll.y) * DPR, w: b.w * DPR, h: b.h * DPR, pad: opt.pad });
      report.push(`${n}:ok`);
    }
    await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: full, ...(strip ? { clip: strip } : {}), animations: 'disabled', caret: 'hide' });
    fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify({ dpr: DPR, dim, maxw, marks: outMarks }, null, 1));
    console.log('snap', name, full ? 'full page' : `${viewport.width}x${viewport.height}`, report.join(' '));
  }
  return { page, ctx, snap };
}

export { lineMiles };
