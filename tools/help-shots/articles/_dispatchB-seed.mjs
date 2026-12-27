// Fictional fleet data for the Fleet map help articles (batch dispatchB). Works ONLY on the batch demo copy b07.
//   node tools/help-shots/articles/_dispatchB-seed.mjs <path to demo/b07/demo.db> [--planned] [--consolidated] [--delivered]
// It can be run again at any time: it puts the fleet back to "right now" (trucks, loads, live link, check-ins), with
// every time counted from the moment it runs. Road routes are stored with the loads, so the server never asks a
// routing service for them.
//   --planned       adds the planned trip the "plan a trip" article saves (Tulsa truck, Oklahoma City to Dallas)
//   --consolidated  groups the two Cedar Fork loads into one consolidated trip
import crypto from 'node:crypto';
import { ROADS, PLACES as P, pointAt, lineMiles } from './_dispatchB-roads.mjs';

const db = process.argv[2];
if (!db || !/b07[\\/]demo\.db$/.test(db)) { console.error('Only the b07 demo copy may be changed'); process.exit(1); }
const flags = new Set(process.argv.slice(3));
process.env.DATABASE_URL = 'file:' + db;
process.chdir('D:/dispatch/server');
const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
const { encodePolyline } = await import('file:///D:/dispatch/server/src/services/fleet/polyline.js');
const { MAYA } = await import('file:///D:/dispatch/dispatchdesk-tutorials/demo/client.mjs');

const me = await prisma.user.findUniqueOrThrow({ where: { email: MAYA.email } });
const now = Date.now();
const MIN = 60_000, H = 60 * MIN;
const at = (min) => new Date(now + min * MIN);
/** A time `hours` from now, moved to the quarter hour. */
const q = (hours) => new Date(Math.round((now + hours * H) / (15 * MIN)) * 15 * MIN);
// Tomorrow's appointments are fixed clock times on the day after today (US Central). T2 is the day after that.
const dayCT = (plus) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date(now + plus * 24 * H));
const T = (hhmm) => new Date(`${dayCT(1)}T${hhmm}:00Z`);
const T2 = (hhmm) => new Date(`${dayCT(2)}T${hhmm}:00Z`);
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

const carriers = await prisma.carrier.findMany({ where: { ownerId: me.id }, select: { id: true, companyName: true } });
const C = (name) => { const c = carriers.find((x) => x.companyName.startsWith(name)); if (!c) throw new Error('no carrier ' + name); return c.id; };
const brokers = await prisma.broker.findMany({ where: { ownerId: me.id }, select: { id: true, companyName: true } });
const B = (name) => brokers.find((x) => x.companyName.startsWith(name))?.id ?? null;
const RED = C('RED RIVER'), CEDAR = C('CEDAR FORK'), MAG = C('MAGNOLIA LINE'), IRON = C('IRON MESA');
const TRI = C('TRI-RIVER'), COPPER = C('COPPER GATE'), SAW = C('SAWGRASS'), LONE = C('LONE OAK');

// --- clean up what an earlier run (or a capture) left behind --------------------------------------------------------
const REFS = ['NL-4107', 'NL-4108', 'NL-4109', 'NL-4110', 'NL-4111', 'NL-4112'];
await prisma.locationShare.deleteMany({ where: { ownerId: me.id } }); // pings go with them
await prisma.loadShare.deleteMany({ where: { ownerId: me.id } });
await prisma.load.updateMany({ where: { ownerId: me.id, consolidationId: { not: null } }, data: { consolidationId: null } });
await prisma.consolidation.deleteMany({ where: { ownerId: me.id } });
await prisma.document.deleteMany({ where: { ownerId: me.id, storedName: { startsWith: 'helpB-' } } });
// Trips saved by a capture run (no reference from this list) and the loads of this script.
await prisma.load.deleteMany({ where: { ownerId: me.id, OR: [{ referenceNumber: { in: REFS.slice(3) } }, { status: { in: ['planned', 'booked', 'in_transit'] }, referenceNumber: { notIn: REFS } }, { status: { in: ['planned', 'booked', 'in_transit'] }, referenceNumber: null }] } });

// --- trucks ---------------------------------------------------------------------------------------------------------
const redRoad = ROADS.shreveportDallas;
const RED_AT = 0.5;
const redPos = pointAt(redRoad.points, RED_AT);
const truck = (id, status, place, minsAgo, extra = {}) => prisma.carrier.update({
  where: { id },
  data: { truckStatus: status, locationCity: place.city, locationState: place.state, locationLat: place.lat, locationLng: place.lng, locationUpdatedAt: at(-minsAgo), locationSource: 'manual', availableAt: null, isFleet: true, ...extra },
});
await truck(RED, 'loaded', { city: 'Tyler', state: 'TX', lat: redPos.lat, lng: redPos.lng }, 1, { locationSource: 'driver_link' });
await truck(MAG, 'loaded', P.tuscaloosa, 135);
await truck(CEDAR, 'available', P.macon, 180);
await truck(IRON, 'off_duty', P.waco, 360, { availableAt: T('12:00') });
await truck(TRI, 'available', P.tulsa, 40);
await truck(COPPER, 'maintenance', P.nashville, 26 * 60, { equipment: 'flatbed' });
await truck(SAW, 'available', P.valdosta, 95, { availableAt: q(5), equipment: 'reefer' });
await truck(LONE, 'unknown', { city: 'Baton Rouge', state: 'LA', lat: 30.4515, lng: -91.1871 }, 50 * 60);

// --- loads ----------------------------------------------------------------------------------------------------------
async function load(ref, data, road) {
  const fields = {
    ownerId: me.id, referenceNumber: ref, equipment: 'dry_van', dispatchFeePercent: 8, deadheadMiles: 0, consolidationId: null,
    routeMiles: road.miles, routeMinutes: road.minutes, routeSource: 'osrm', routeComputedAt: new Date(now), loadedMiles: road.miles, lastCheckCallAt: null,
    ...data,
  };
  const old = await prisma.load.findFirst({ where: { ownerId: me.id, referenceNumber: ref } });
  const row = old ? await prisma.load.update({ where: { id: old.id }, data: fields }) : await prisma.load.create({ data: fields });
  const geometry = encodePolyline(road.points);
  await prisma.loadRoute.upsert({ where: { loadId: row.id }, create: { loadId: row.id, geometry }, update: { geometry } });
  await prisma.loadEvent.deleteMany({ where: { loadId: row.id } });
  await prisma.loadShare.deleteMany({ where: { loadId: row.id } });
  return row;
}
const ends = (a, b) => ({ originCity: a.city, originState: a.state, originLat: a.lat, originLng: a.lng, destCity: b.city, destState: b.state, destLat: b.lat, destLng: b.lng });
const CT = 'America/Chicago', ET = 'America/New_York';

const l7 = await load('NL-4107', {
  ...ends(P.shreveport, P.dallas), carrierId: RED, brokerId: B('Lone Star'), status: 'in_transit', rateCents: 98000, commodity: 'Packaged goods', weightLbs: 38000,
  pickupFacility: 'Riverfront Distribution', deliveryFacility: 'Trinity Cold Storage', pickupTz: CT, deliveryTz: CT,
  pickupDate: q(-2.5), pickupWindowStart: q(-2.5), pickupWindowEnd: q(-1.5), deliveryDate: q(1.5), deliveryWindowStart: q(1.5), deliveryWindowEnd: q(4.5),
}, redRoad);
const l8 = await load('NL-4108', {
  ...ends(P.jackson, P.atlanta), carrierId: MAG, brokerId: B('Peachtree'), status: 'in_transit', rateCents: 112000, commodity: 'Paper products', weightLbs: 41000,
  pickupFacility: 'Pearl River Paper', deliveryFacility: 'Peachtree Crossdock', pickupTz: CT, deliveryTz: ET,
  pickupDate: q(-5.5), pickupWindowStart: q(-5.5), pickupWindowEnd: q(-4.5), deliveryDate: q(2), deliveryWindowStart: q(2), deliveryWindowEnd: q(6),
}, ROADS.jacksonAtlanta);
const l9 = await load('NL-4109', {
  ...ends(P.macon, P.jacksonville), carrierId: CEDAR, brokerId: B('Peachtree'), status: 'booked', rateCents: 99500, commodity: 'Bottled drinks', weightLbs: 21000,
  pickupFacility: 'Ocmulgee Bottling', deliveryFacility: 'St. Johns Grocery DC', pickupTz: ET, deliveryTz: ET,
  pickupDate: T('13:00'), pickupWindowStart: T('13:00'), pickupWindowEnd: T('15:00'), deliveryDate: T('23:00'), deliveryWindowStart: T('23:00'), deliveryWindowEnd: T2('03:00'),
}, ROADS.maconJacksonville);
const l10 = await load('NL-4110', {
  ...ends(P.dublin, P.savannah), carrierId: CEDAR, brokerId: B('Bayou'), status: 'booked', rateCents: 62000, commodity: 'Flooring', weightLbs: 14500,
  pickupFacility: 'Oconee Flooring Mill', deliveryFacility: 'Harbor Street Warehouse', pickupTz: ET, deliveryTz: ET,
  pickupDate: T('15:30'), pickupWindowStart: T('15:30'), pickupWindowEnd: T('17:30'), deliveryDate: T('19:00'), deliveryWindowStart: T('19:00'), deliveryWindowEnd: T('22:00'),
}, ROADS.dublinSavannah);
await load('NL-4111', {
  ...ends(P.littleRock, P.memphis), carrierId: null, brokerId: B('Lone Star'), status: 'planned', rateCents: 54000, commodity: 'Auto parts', weightLbs: 26000,
  pickupFacility: 'Rock Street Parts', deliveryFacility: 'Bluff City Freight', pickupTz: CT, deliveryTz: CT,
  pickupDate: T('14:00'), pickupWindowStart: T('14:00'), pickupWindowEnd: T('17:00'), deliveryDate: T('19:00'), deliveryWindowStart: T('19:00'), deliveryWindowEnd: T('23:00'),
}, ROADS.littleRockMemphis);
if (flags.has('--planned')) {
  await load('NL-4112', {
    ...ends(P.okc, P.dallas), carrierId: TRI, brokerId: B('Lone Star'), status: 'planned', rateCents: 78000, deadheadMiles: ROADS.tulsaOkc.miles,
    pickupTz: CT, deliveryTz: CT, pickupDate: q(3), deliveryDate: q(10), deliveryWindowStart: q(10), deliveryWindowEnd: q(10), referenceNumber: 'NL-4112', fuelPricePerGallon: 3.61, mpg: 6.5,
  }, ROADS.okcDallas);
}

// --- Red River: a driver link that is sharing right now, with the last hour and a half of fixes --------------------------
const share = await prisma.locationShare.create({ data: {
  carrierId: RED, ownerId: me.id, tokenHash: sha('helpB-red-river-link'), driverName: 'Darnell Hughes', driverPhone: '(318) 555-0110', loadId: l7.id,
  status: 'sharing', consentAt: at(-150), expiresAt: at(21.5 * 60), durationHours: 24, claimMinutes: 120,
  deviceHash: sha('helpB-device'), deviceLabel: 'iPhone · Safari', deviceKind: 'mobile', deviceBoundAt: at(-150), firstBoundAt: at(-150), firstSeenIp: 'this server',
  pinHash: 'helpB-not-a-real-pin-hash', pinAttempts: 0, pinVerifiedAt: at(-150),
  trustedLat: redPos.lat, trustedLng: redPos.lng, trustedAt: at(-1),
  lastLat: redPos.lat, lastLng: redPos.lng, lastAccuracy: 9, lastSpeed: 27.7, lastHeading: redPos.heading, lastAt: at(-1),
} });
const pings = [];
for (let m = 88; m >= 1; m -= 3) {
  const p = pointAt(redRoad.points, 0.06 + (RED_AT - 0.06) * ((88 - m) / 87));
  pings.push({ shareId: share.id, lat: p.lat, lng: p.lng, accuracy: 9, speed: 27.7, heading: p.heading, at: at(-m) });
}
await prisma.locationPing.createMany({ data: pings });

// --- timeline ---------------------------------------------------------------------------------------------------------
const ev = (loadId, type, min, source, note = null, data = null, pt = null) => prisma.loadEvent.create({ data: { loadId, ownerId: me.id, type, at: at(min), source, note, lat: pt?.lat ?? null, lng: pt?.lng ?? null, data: data ? JSON.stringify(data) : null } });
await ev(l7.id, 'arrived_pickup', -146, 'driver_link', null, null, P.shreveport);
await ev(l7.id, 'loaded', -102, 'driver_link', null, null, P.shreveport);
const bol = await prisma.document.create({ data: { ownerId: me.id, uploadedById: me.id, carrierId: RED, loadId: l7.id, type: 'bol', originalName: 'BOL NL-4107.jpg', storedName: 'helpB-bol-nl-4107.jpg', mimeType: 'image/jpeg', sizeBytes: 412000, source: 'driver_link', createdAt: at(-99) } });
await ev(l7.id, 'document', -99, 'driver_link', 'Driver sent a BOL', { documentId: bol.id, type: 'bol' });
await ev(l7.id, 'note', -97, 'driver_link', 'Hours left: drive 8:30 · shift 10:45 · cycle 41:00', { hos: { driveLeftMin: 510, shiftLeftMin: 645, cycleLeftMin: 2460 } });
await ev(l8.id, 'status', -322, 'dispatcher', 'Status changed from booked to in transit', { from: 'booked', to: 'in_transit', by: me.id });

// --- consolidated trip (after the article's "create" pictures) -----------------------------------------------------------
if (flags.has('--consolidated')) {
  const stops = [{ loadId: l9.id, kind: 'pickup' }, { loadId: l10.id, kind: 'pickup' }, { loadId: l10.id, kind: 'delivery' }, { loadId: l9.id, kind: 'delivery' }];
  const r = ROADS.consolidated;
  const c = await prisma.consolidation.create({ data: { ownerId: me.id, carrierId: CEDAR, name: 'Georgia two-load run', status: 'planned', stops: JSON.stringify(stops), routeGeometry: encodePolyline(r.points), routeMiles: r.miles, routeMinutes: r.minutes, routeComputedAt: new Date(now) } });
  await prisma.load.updateMany({ where: { id: { in: [l9.id, l10.id] } }, data: { consolidationId: c.id } });
  for (const l of [l9, l10]) await ev(l.id, 'note', -2, 'dispatcher', `Added to consolidated trip "Georgia two-load run"`, { consolidation: { id: c.id, action: 'joined' }, by: me.id });
}

console.log(`seeded b07 at ${new Date(now).toISOString()}: flags [${[...flags].join(' ')}], Red River at ${redPos.lat.toFixed(3)},${redPos.lng.toFixed(3)}; road miles ${Object.entries(ROADS).map(([k, r]) => `${k} ${r.miles}`).join(', ')}; line check ${Math.round(lineMiles(redRoad.points))}`);
await prisma.$disconnect();
process.exit(0);
