// leadsA Help Center captures: fictional FMCSA data for Carrier check. Adapted from the film fixtures
// (dispatchdesk-tutorials/04-carrier-check/fmcsa.mjs): raw rows shaped like the FMCSA datasets are run through the
// server's own pure assembly functions, so every answer has exactly the shape the real API returns.
// Nothing here calls FMCSA or opens a database (the server modules are imported for their pure functions only;
// DATABASE_URL points at the demo COPY given in LEADSA_DB so no other database can be touched by accident).
if (!process.env.LEADSA_DB || /server[\\/]data[\\/]/.test(process.env.LEADSA_DB)) throw new Error('set LEADSA_DB to the path of the demo database COPY');
process.env.DATABASE_URL = 'file:' + process.env.LEADSA_DB;
const S = (p) => import(`file:///D:/dispatch/server/src/${p}`);
const { assembleProfile } = await S('services/carriers/profile.js');
const { assembleInspections } = await S('services/carriers/inspections.js');
const { assembleRelated } = await S('services/carriers/related.js');
const { parseCheckQuery, checkRow } = await S('services/carriers/carrierCheck.js');
const { mapRecord } = await S('services/carriers/fmcsaCensus.js');

export const HERO = {
  dot: '5826431', mc: '2132085', name: 'MESQUITE FLATS TRANSPORT LLC', phone: '9795550163', email: 'dispatch@mesquiteflats.test',
  street: '5600 MESQUITE FLATS RD', city: 'BRYAN', state: 'TX', zip: '77807', officer: 'RAMON ESTRADA',
};
export const RELATED = { dot: '5807316', mc: '2108744', name: 'ESTRADA LINE HAULING LLC', city: 'BRYAN', state: 'TX', since: '20170421' };

const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');

/** Company Census (az4n-8mr2) row of the carrier being checked. */
function censusRow() {
  return {
    dot_number: HERO.dot, legal_name: HERO.name, dba_name: '', status_code: 'A', add_date: '20220613',
    business_org_desc: 'LIMITED LIABILITY COMPANY', company_officer_1: HERO.officer, company_officer_2: '', dun_bradstreet_no: '',
    docket1prefix: 'MC', docket1: HERO.mc, docket1_status_code: 'A',
    phone: HERO.phone, cell_phone: '', fax: '', email_address: HERO.email.toUpperCase(),
    phy_street: HERO.street, phy_city: HERO.city, phy_state: HERO.state, phy_zip: HERO.zip, phy_country: 'US',
    carrier_mailing_street: HERO.street, carrier_mailing_city: HERO.city, carrier_mailing_state: HERO.state, carrier_mailing_zip: HERO.zip, carrier_mailing_country: 'US',
    undeliv_phy: 'N', carrier_mailing_und_date: '',
    carrier_operation: 'A', classdef: 'AUTHORIZED FOR HIRE', carship: 'C', hm_ind: 'N',
    crgo_genfreight: 'X', crgo_bldgmat: 'X', crgo_paperprod: 'X', crgo_beverages: 'X',
    power_units: '5', truck_units: '', bus_units: '0', owntract: '5', owntrail: '7', owntruck: '0',
    total_drivers: '6', total_cdl: '6', driver_inter_total: '6', interstate_within_100_miles: '2', interstate_beyond_100_miles: '4',
    total_intrastate_drivers: '0', avg_drivers_leased_per_month: '0', mcs150_date: '20260218', mcs150_mileage: '612000', mcs150_mileage_year: '2025',
    safety_rating: '', safety_rating_date: '', review_type: '', review_date: '', recordable_crash_rate: '', prior_revoke_flag: 'N', prior_revoke_dot_number: '', phy_omc_region: '6',
  };
}

/** Census row of the carrier that shares its phone (a family fleet: active, never revoked). */
function relatedRow() {
  return {
    dot_number: RELATED.dot, legal_name: RELATED.name, dba_name: '', status_code: 'A', add_date: RELATED.since, docket1prefix: 'MC', docket1: RELATED.mc,
    phone: HERO.phone, cell_phone: '', email_address: 'OFFICE@ESTRADALINE.TEST', phy_street: '1907 RIVER BEND LN', phy_city: 'BRYAN', phy_state: 'TX', phy_zip: '77808',
    power_units: '2', prior_revoke_flag: 'N',
  };
}

const MOTUS_TYPE = 'COMMON CARRIER OF PROPERTY (EXCEPT HOUSEHOLD GOODS)';
const docket = `MC${HERO.mc}`;
const bipdPolicy = (no, eff, cancel, reason) => ({
  usdot_number: HERO.dot, docket_number: docket, ins_type_code: '1', ins_class_code: 'P', ins_form_code: '91X', ins_type_desc: 'BIPD',
  insurance_company_name: 'BLUE NORTHER CASUALTY CO', policy_no: no, max_cov_amount: '1000000', underl_lim_amount: '0', effective_date: eff,
  ...(cancel ? { cancl_effective_date: cancel, filing_status_reason: reason } : { trans_date: '20260224' }),
});

/** Raw source answers for assembleProfile (QCMobile is not set up on the demo server: no web key). */
function profileSources(now) {
  // datasets refresh daily at 11:05 UTC: the latest refresh at or before `now` (never a date after the fetch)
  let refresh = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 11, 5);
  if (refresh > now.getTime()) refresh -= 864e5;
  const asOf = new Date(refresh).toISOString();
  const ok = (rows) => ({ ok: true, rows, asOf });
  return {
    census: ok([censusRow()]),
    motus: ok([{
      usdot_number: HERO.dot, docket_number: docket, legal_name: HERO.name, dba_name: '', op_auth_type: MOTUS_TYPE, op_auth_status: 'ACTIVE',
      bipd_file: '1000000', min_cov_amount: '750000', cargo_req: 'N', cargo_file: '', bond_req: 'N', bond_file: '',
      bus_telno: HERO.phone, bus_street_po: HERO.street, bus_city: HERO.city, bus_state_code: HERO.state, bus_zip_code: HERO.zip, bus_ctry_code: 'US',
      mail_street_po: HERO.street, mail_city: HERO.city, mail_state_code: HERO.state, mail_zip_code: HERO.zip, mail_ctry_code: 'US',
      bus_undeliverable_mail: 'Y', mail_undeliverable_mail: 'Y',
    }]),
    licensing: ok([]),
    motusInsurance: ok([bipdPolicy('MFT-260301', '20260301')]),
    insurance: ok([]),
    motusAuthorityHistory: ok([
      { usdot_number: HERO.dot, docket_number: docket, op_auth_type: MOTUS_TYPE, op_auth_status: 'ACTIVE', status_change_date: '20230307', reason: 'GRANTED' },
      { usdot_number: HERO.dot, docket_number: docket, op_auth_type: MOTUS_TYPE, op_auth_status: 'PENDING', status_change_date: '20230118', reason: 'APPLICATION RECEIVED' },
    ]),
    authorityHistory: ok([]),
    motusInsuranceHistory: ok([
      bipdPolicy('MFT-250301', '20250301', '20260301', 'REPLACED'),
      bipdPolicy('MFT-240301', '20240301', '20250301', 'REPLACED'),
      bipdPolicy('MFT-230301', '20230301', '20240301', 'REPLACED'),
    ]),
    insuranceHistory: ok([]),
    qcmobile: { ok: false, skipped: true, error: 'Not set up (needs the FMCSA web key)' },
  };
}

// Roadside inspections on file: [date, level, state, place, violations [[part, section, code, text, oos]]]. 14 fall in the
// 24-month window: vehicle levels 12 with 1 vehicle out-of-service (8.3%), driver levels 13 with none (0%), no crashes.
const INSPECTIONS = [
  ['2026-10-27', 2, 'TX', 'HUNTSVILLE', []],
  ['2026-09-15', 1, 'TX', 'WACO', [['393', '9A1', '393.9A1', 'Inoperable required lamp', false]]],
  ['2026-08-03', 3, 'LA', 'SHREVEPORT', []],
  ['2026-06-22', 2, 'TX', 'CONROE', []],
  ['2026-05-11', 2, 'TX', 'BRYAN', []],
  ['2026-03-30', 5, 'TX', 'BRYAN', []],
  ['2026-01-19', 2, 'OK', 'DURANT', [['396', '3A1', '396.3A1', 'Inspection, repair and maintenance of parts and accessories', false]]],
  ['2025-12-08', 1, 'TX', 'HOUSTON', []],
  ['2025-10-14', 2, 'AR', 'TEXARKANA', [['393', '75A3', '393.75A3', 'Tire: flat and/or audible air leak', true]]],
  ['2025-08-26', 2, 'TX', 'MADISONVILLE', []],
  ['2025-06-09', 1, 'LA', 'LAKE CHARLES', [['392', '2-SLLS2', '392.2-SLLS2', 'State or local laws: speeding 6-10 miles per hour over the speed limit', false]]],
  ['2025-04-21', 3, 'TX', 'CALDWELL', []],
  ['2025-02-03', 1, 'TX', 'BRYAN', []],
  ['2024-12-16', 2, 'TX', 'COLLEGE STATION', []],
  ['2024-09-30', 2, 'TX', 'NAVASOTA', []],
  ['2024-06-17', 1, 'TX', 'BRYAN', [['393', '47E', '393.47E', 'Clamp or roto-chamber type brake(s) out of adjustment', false]]],
];

/** Raw MCMIS answers for assembleInspections (grouped the way the server's queries group them). */
function inspectionSources(now) {
  const since = ymd(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 24, now.getUTCDate())));
  const rows = INSPECTIONS.map(([date, level, state, place, viols], i) => {
    const oosV = viols.filter((v) => v[4]).length;
    return { id: String(84100230 + (INSPECTIONS.length - i) * 7), date: date.replace(/-/g, ''), level, state, place, viols, oosV };
  });
  const inWindow = rows.filter((r) => r.date >= since);
  const agg = new Map();
  for (const r of inWindow) {
    const k = `${r.date}|${r.level}`;
    const a = agg.get(k) || { insp_date: r.date, insp_level_id: String(r.level), n: 0, d_oos: 0, v_oos: 0, any_oos: 0, hm: 0, hm_oos: 0, wv: 0 };
    a.n += 1; a.v_oos += r.oosV ? 1 : 0; a.any_oos += r.oosV ? 1 : 0; a.wv += r.viols.length ? 1 : 0;
    agg.set(k, a);
  }
  const str = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)]));
  const yearly = new Map();
  for (const r of rows) { const y = yearly.get(r.date) || { insp_date: r.date, n: 0, any_oos: 0 }; y.n += 1; y.any_oos += r.oosV ? 1 : 0; yearly.set(r.date, y); }
  const states = new Map();
  for (const r of inWindow) states.set(r.state, (states.get(r.state) || 0) + 1);
  return {
    aggregate: { ok: true, rows: [...agg.values()].map(str) },
    yearly: { ok: true, rows: [...yearly.values()].map(str) },
    states: { ok: true, rows: [...states].sort((a, b) => b[1] - a[1]).map(([s, n]) => ({ report_state: s, n: String(n) })) },
    recent: { ok: true, rows: rows.map((r) => ({
      inspection_id: r.id, insp_date: r.date, report_number: '', report_state: r.state, location_desc: r.place, insp_level_id: String(r.level), insp_facility: 'R',
      viol_total: String(r.viols.length), oos_total: String(r.oosV), driver_oos_total: '0', vehicle_oos_total: String(r.oosV), hazmat_oos_total: '0', hazmat_placard_req: 'N', post_acc_ind: 'N',
    })) },
    violations: { ok: true, rows: rows.flatMap((r) => r.viols.map(([part, section, code, text, oos], j) => ({
      inspection_id: r.id, insp_unit_id: '', part_no: part, part_no_section: section, viol_code: code, viol_desc: text, out_of_service_indicator: oos ? 'Y' : 'N', citation_number: '', seq_no: String(j + 1),
    }))) },
    // Inspected units would carry plates and VINs: left out, so nothing real-looking is shown.
    units: { ok: true, rows: [] },
    crashAggregate: { ok: true, rows: [{ n: '0', fatal: '0', injury: '0', tow: '0' }] },
    crashes: { ok: true, rows: [] },
  };
}

/** Every carrier-check answer for the film, as of `now`. `crmId` = the hero's id in the demo CRM (null if not saved). */
export function buildFixtures({ now = new Date(), crmId = null } = {}) {
  const profile = assembleProfile(profileSources(now), { dot: HERO.dot, now });
  const report = assembleInspections(inspectionSources(now), { dot: HERO.dot, now, vins: new Map() });
  const related = assembleRelated({ dot: HERO.dot, contact: profile.contact, rows: [relatedRow()], now });
  // Search: census record + live authority (Motus: active, insurance on file) + CRM state, as routes/carrierProfile.js builds it.
  const rec = mapRecord(censusRow());
  const authority = { status: 'active', label: 'Authority active · insurance on file', insuranceOnFile: true, revocationPending: false, source: 'FMCSA licensing', complete: true };
  const item = checkRow({ ...rec, authorityStatus: 'active', operatingStatus: authority.label, authority, existsInCrm: !!crmId, existingId: crmId || null, teamClaims: [] });
  const search = (q) => ({ query: parseCheckQuery(q), items: [item], authorityAnswered: true });
  return { profile, report, related, search, item };
}

/** Extra census rows for a name search and the bulk check (fictional; one has inactive authority). */
const OTHERS = [
  { dot: '5831902', mc: '2135517', name: 'MESQUITE RIDGE HAULING INC', city: 'ABILENE', state: 'TX', units: '2', add: '20250811', mcs: '20250811', auth: 'active' },
  { dot: '5804466', mc: '2106093', name: 'MESQUITE CREEK FREIGHT LLC', city: 'LAREDO', state: 'TX', units: '9', add: '20190305', mcs: '20231120', auth: 'inactive' },
  { dot: '5839158', mc: '2139240', name: 'BIG THICKET CARRIERS LLC', city: 'BEAUMONT', state: 'TX', units: '3', add: '20260902', mcs: '20260902', auth: 'pending' },
];
const AUTH = {
  active: { status: 'active', label: 'Authority active · insurance on file', insuranceOnFile: true },
  inactive: { status: 'inactive', label: 'Authority inactive (FMCSA licensing)', insuranceOnFile: false },
  pending: { status: 'pending', label: 'Authority pending', insuranceOnFile: false },
};
export function otherRows() {
  return OTHERS.map((o) => {
    const rec = mapRecord({ dot_number: o.dot, legal_name: o.name, dba_name: '', status_code: 'A', add_date: o.add, docket1prefix: 'MC', docket1: o.mc, phy_city: o.city, phy_state: o.state, power_units: o.units, total_drivers: o.units, mcs150_date: o.mcs, carrier_operation: 'A', prior_revoke_flag: 'N' });
    const a = { ...AUTH[o.auth], revocationPending: false, source: 'FMCSA licensing', complete: true };
    return checkRow({ ...rec, authorityStatus: a.status, operatingStatus: a.label, authority: a, existsInCrm: false, existingId: null, teamClaims: [] });
  });
}
export { parseCheckQuery };
