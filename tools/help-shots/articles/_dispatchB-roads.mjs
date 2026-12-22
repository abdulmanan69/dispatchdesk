// Fictional road lines for the Fleet map help articles (batch dispatchB). No routing service is asked: each line is a
// hand-made list of points along an interstate, smoothed, in the shape the app stores ([lng, lat] points, miles, minutes).
// Used by _dispatchB-seed.mjs (stored routes) and _dispatchB-common.mjs (browser fixtures).

export const PLACES = {
  shreveport: { city: 'Shreveport', state: 'LA', lat: 32.52515, lng: -93.75018 },
  dallas: { city: 'Dallas', state: 'TX', lat: 32.77666, lng: -96.79699 },
  jackson: { city: 'Jackson', state: 'MS', lat: 32.2988, lng: -90.1848 },
  atlanta: { city: 'Atlanta', state: 'GA', lat: 33.749, lng: -84.38798 },
  macon: { city: 'Macon', state: 'GA', lat: 32.8407, lng: -83.6324 },
  dublin: { city: 'Dublin', state: 'GA', lat: 32.5404, lng: -82.9038 },
  savannah: { city: 'Savannah', state: 'GA', lat: 32.0809, lng: -81.0912 },
  jacksonville: { city: 'Jacksonville', state: 'FL', lat: 30.3322, lng: -81.6557 },
  okc: { city: 'Oklahoma City', state: 'OK', lat: 35.4676, lng: -97.5164 },
  tulsa: { city: 'Tulsa', state: 'OK', lat: 36.154, lng: -95.9928 },
  littleRock: { city: 'Little Rock', state: 'AR', lat: 34.7465, lng: -92.2896 },
  memphis: { city: 'Memphis', state: 'TN', lat: 35.1495, lng: -90.049 },
  waco: { city: 'Waco', state: 'TX', lat: 31.5493, lng: -97.1467 },
  nashville: { city: 'Nashville', state: 'TN', lat: 36.1627, lng: -86.7816 },
  valdosta: { city: 'Valdosta', state: 'GA', lat: 30.8327, lng: -83.2785 },
  lufkin: { city: 'Lufkin', state: 'TX', lat: 31.3382, lng: -94.7291 },
  tuscaloosa: { city: 'Tuscaloosa', state: 'AL', lat: 33.17, lng: -87.52 },
  oxford: { city: 'Oxford', state: 'AL', lat: 33.61, lng: -85.83 },
};
const P = PLACES;
const ll = (p) => [p.lat, p.lng];

// Way points as [lat, lng], first and last are the exact stop points.
const WAY = {
  shreveportDallas: [ll(P.shreveport), [32.47, -93.86], [32.44, -93.97], [32.47, -94.06], [32.49, -94.37], [32.46, -94.57], [32.44, -94.74], [32.42, -94.87], [32.42, -95.05], [32.44, -95.22], [32.47, -95.39], [32.52, -95.64], [32.56, -95.86], [32.66, -96.08], [32.73, -96.29], [32.748, -96.47], [32.79, -96.6], [32.79, -96.7], ll(P.dallas)],
  jacksonAtlanta: [ll(P.jackson), [32.27, -90.1], [32.28, -89.99], [32.33, -89.73], [32.35, -89.47], [32.33, -89.16], [32.36, -88.7], [32.43, -88.37], [32.58, -88.19], [32.84, -87.89], [33.02, -87.7], ll(P.tuscaloosa), [33.28, -87.2], [33.38, -86.97], [33.52, -86.8], [33.55, -86.55], [33.59, -86.28], [33.6, -86.05], ll(P.oxford), [33.63, -85.59], [33.72, -85.29], [33.71, -84.92], [33.73, -84.74], [33.75, -84.55], ll(P.atlanta)],
  maconJacksonville: [ll(P.macon), [32.7, -83.66], [32.46, -83.73], [32.2, -83.75], [31.96, -83.78], [31.7, -83.65], [31.45, -83.51], [31.17, -83.45], [30.85, -83.33], [30.6, -83.15], [30.4, -82.9], [30.19, -82.67], [30.24, -82.4], [30.28, -82.12], [30.3, -81.9], ll(P.jacksonville)],
  maconDublin: [ll(P.macon), [32.8, -83.55], [32.72, -83.42], [32.63, -83.25], [32.55, -83.08], [32.48, -82.95], ll(P.dublin)],
  dublinSavannah: [ll(P.dublin), [32.47, -82.9], [32.42, -82.75], [32.38, -82.59], [32.38, -82.3], [32.37, -82.06], [32.3, -81.85], [32.22, -81.6], [32.15, -81.4], [32.1, -81.26], ll(P.savannah)],
  savannahJacksonville: [ll(P.savannah), [32.03, -81.2], [31.98, -81.27], [31.92, -81.31], [31.65, -81.4], [31.38, -81.45], [31.2, -81.52], [30.98, -81.63], [30.8, -81.66], [30.6, -81.65], [30.45, -81.64], ll(P.jacksonville)],
  okcDallas: [ll(P.okc), [35.33, -97.49], [35.22, -97.44], [35.01, -97.37], [34.74, -97.25], [34.45, -97.17], [34.17, -97.16], [33.9, -97.14], [33.63, -97.15], [33.4, -97.17], [33.2, -97.13], [33.05, -97.0], [32.9, -96.9], ll(P.dallas)],
  tulsaOkc: [ll(P.tulsa), [36.06, -96.05], [36.0, -96.11], [35.88, -96.38], [35.75, -96.66], [35.7, -96.88], [35.63, -97.15], [35.55, -97.4], ll(P.okc)],
  littleRockMemphis: [ll(P.littleRock), [34.78, -92.1], [34.8, -91.9], [34.83, -91.55], [34.89, -91.19], [35.01, -90.79], [35.1, -90.45], [35.15, -90.18], ll(P.memphis)],
};

const R = 3958.8;
export function miles(a, b) { // [lng, lat]
  const t = (d) => (d * Math.PI) / 180;
  const h = Math.sin(t(b[1] - a[1]) / 2) ** 2 + Math.cos(t(a[1])) * Math.cos(t(b[1])) * Math.sin(t(b[0] - a[0]) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const lineMiles = (pts) => pts.reduce((s, p, i) => (i ? s + miles(pts[i - 1], p) : 0), 0);

/** Smooth curve through the way points (Catmull-Rom), as [lng, lat] rounded to 5 places. The ends stay exact. */
function smooth(way, per = 8) {
  const pts = way.map(([lat, lng]) => [lng, lat]);
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < per; s++) {
      const t = s / per;
      const f = (k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push(s === 0 ? [p1[0], p1[1]] : [Math.round(f(0) * 1e5) / 1e5, Math.round(f(1) * 1e5) / 1e5]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const MPH = 61;
function road(points) {
  const mi = lineMiles(points) * 1.04; // real roads wind a little more than the drawn line
  return { points, miles: Math.round(mi), minutes: Math.round((mi / MPH) * 60) };
}
const join = (...lines) => lines.flatMap((l, i) => (i ? l.slice(1) : l));

const S = Object.fromEntries(Object.entries(WAY).map(([k, w]) => [k, smooth(w)]));
export const ROADS = {
  shreveportDallas: road(S.shreveportDallas),
  jacksonAtlanta: road(S.jacksonAtlanta),
  maconJacksonville: road(S.maconJacksonville),
  dublinSavannah: road(S.dublinSavannah),
  okcDallas: road(S.okcDallas),
  tulsaOkc: road(S.tulsaOkc),
  littleRockMemphis: road(S.littleRockMemphis),
  // Consolidated trip: Macon pickup, Dublin pickup, Savannah delivery, Jacksonville delivery.
  consolidated: road(join(S.maconDublin, S.dublinSavannah, S.savannahJacksonville)),
};

/** The point `fraction` of the way along a line, with the heading there: { lng, lat, heading, index }. */
export function pointAt(points, fraction) {
  const total = lineMiles(points);
  let left = total * Math.min(1, Math.max(0, fraction));
  for (let i = 1; i < points.length; i++) {
    const d = miles(points[i - 1], points[i]);
    if (left <= d || i === points.length - 1) {
      const t = d ? Math.min(1, left / d) : 0;
      const a = points[i - 1], b = points[i];
      const heading = (Math.atan2((b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1]) * 180) / Math.PI;
      return { lng: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t, heading: (heading + 360) % 360, index: i };
    }
    left -= d;
  }
  return null;
}

/** The known road between two points (either direction is not assumed: only from -> to), or null. */
export function roadBetween(from, to, tol = 0.03) {
  const near = (p, q) => Math.abs(p[0] - q.lng) < tol && Math.abs(p[1] - q.lat) < tol;
  for (const r of Object.values(ROADS)) if (near(r.points[0], from) && near(r.points[r.points.length - 1], to)) return r;
  return null;
}
