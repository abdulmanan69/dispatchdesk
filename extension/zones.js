// US time zones for the popup map and the call panel clock. No network: the browser's own clock and Intl do the work.

/** The six zone groups, in the app's map colors (Eastern blue, Central green, Mountain amber, Pacific purple). */
export const ZONES = [
  { id: 'E', label: 'Eastern', tz: 'America/New_York' },
  { id: 'C', label: 'Central', tz: 'America/Chicago' },
  { id: 'M', label: 'Mountain', tz: 'America/Denver' },
  { id: 'P', label: 'Pacific', tz: 'America/Los_Angeles' },
  { id: 'AK', label: 'Alaska', tz: 'America/Anchorage' },
  { id: 'HI', label: 'Hawaii', tz: 'Pacific/Honolulu' },
];

// One row per state: code, name (underscores for spaces), IANA zone, zone group, then column and row on the tile map.
const ROWS = `AK Alaska America/Anchorage AK 0 0;ME Maine America/New_York E 10 0;
WI Wisconsin America/Chicago C 6 1;VT Vermont America/New_York E 9 1;NH New_Hampshire America/New_York E 10 1;
WA Washington America/Los_Angeles P 0 2;ID Idaho America/Boise M 1 2;MT Montana America/Denver M 2 2;ND North_Dakota America/Chicago C 3 2;MN Minnesota America/Chicago C 4 2;IL Illinois America/Chicago C 5 2;MI Michigan America/Detroit E 6 2;NY New_York America/New_York E 8 2;MA Massachusetts America/New_York E 9 2;
OR Oregon America/Los_Angeles P 0 3;NV Nevada America/Los_Angeles P 1 3;WY Wyoming America/Denver M 2 3;SD South_Dakota America/Chicago C 3 3;IA Iowa America/Chicago C 4 3;IN Indiana America/Indiana/Indianapolis E 5 3;OH Ohio America/New_York E 6 3;PA Pennsylvania America/New_York E 7 3;NJ New_Jersey America/New_York E 8 3;CT Connecticut America/New_York E 9 3;RI Rhode_Island America/New_York E 10 3;
CA California America/Los_Angeles P 0 4;UT Utah America/Denver M 1 4;CO Colorado America/Denver M 2 4;NE Nebraska America/Chicago C 3 4;MO Missouri America/Chicago C 4 4;KY Kentucky America/New_York E 5 4;WV West_Virginia America/New_York E 6 4;VA Virginia America/New_York E 7 4;MD Maryland America/New_York E 8 4;DE Delaware America/New_York E 9 4;
AZ Arizona America/Phoenix M 1 5;NM New_Mexico America/Denver M 2 5;KS Kansas America/Chicago C 3 5;AR Arkansas America/Chicago C 4 5;TN Tennessee America/Chicago C 5 5;NC North_Carolina America/New_York E 6 5;SC South_Carolina America/New_York E 7 5;DC District_of_Columbia America/New_York E 8 5;
OK Oklahoma America/Chicago C 3 6;LA Louisiana America/Chicago C 4 6;MS Mississippi America/Chicago C 5 6;AL Alabama America/Chicago C 6 6;GA Georgia America/New_York E 7 6;
HI Hawaii Pacific/Honolulu HI 0 7;TX Texas America/Chicago C 3 7;FL Florida America/New_York E 8 7`;

export const STATES = ROWS.split(';').map((row) => {
  const [code, name, tz, zone, col, r] = row.trim().split(' ');
  return { code, name: name.replace(/_/g, ' '), tz, zone, col: Number(col), row: Number(r) };
});

export const STATE_TZ = Object.fromEntries(STATES.map((s) => [s.code, s.tz]));

/**
 * Local time in a zone and where it stands in the calling day. Same hours as the app: weekdays, 8 AM to 7 PM local.
 * Returns { time, text, ok }.
 */
export function localInfo(tz, now = new Date()) {
  if (!tz) return { time: '', text: 'Time zone unknown', ok: true };
  const time = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(now);
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false, weekday: 'short' }).formatToParts(now);
  const hour = Number(p.find((x) => x.type === 'hour').value) % 24;
  const wd = p.find((x) => x.type === 'weekday').value;
  if (wd === 'Sat' || wd === 'Sun') return { time, text: 'Weekend locally', ok: false };
  if (hour < 8) return { time, text: 'Too early locally', ok: false };
  if (hour >= 19) return { time, text: 'After hours locally', ok: false };
  return { time, text: hour < 11 ? 'Prime window' : 'Good window', ok: true };
}

/** Short clock for a zone row: "3:42 PM". */
export const clock = (tz, now = new Date()) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(now);
