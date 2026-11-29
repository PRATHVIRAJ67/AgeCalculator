/**
 * Time zone data and DST-aware conversion helpers.
 * Shared by the main Time Zone Converter and the /<from>-to-<to>/ pair pages,
 * and safe to import from both server (build time) and browser scripts.
 */

export interface Zone {
  slug: string;
  /** Standard-time abbreviation, e.g. "EST" */
  abbr: string;
  /** Daylight-time abbreviation if the zone observes DST, e.g. "EDT" */
  dstAbbr?: string;
  name: string;
  iana: string;
  /** Where people will recognise it */
  places: string;
}

export const ZONES: Record<string, Zone> = {
  utc: { slug: 'utc', abbr: 'UTC', name: 'Coordinated Universal Time', iana: 'UTC', places: 'the global reference time' },
  gmt: { slug: 'gmt', abbr: 'GMT', dstAbbr: 'BST', name: 'UK Time (Greenwich Mean Time)', iana: 'Europe/London', places: 'London, Edinburgh, Dublin' },
  ist: { slug: 'ist', abbr: 'IST', name: 'India Standard Time', iana: 'Asia/Kolkata', places: 'Mumbai, New Delhi, Bengaluru, Chennai' },
  est: { slug: 'est', abbr: 'EST', dstAbbr: 'EDT', name: 'Eastern Time', iana: 'America/New_York', places: 'New York, Toronto, Washington DC, Miami' },
  cst: { slug: 'cst', abbr: 'CST', dstAbbr: 'CDT', name: 'Central Time', iana: 'America/Chicago', places: 'Chicago, Dallas, Houston, Mexico City area' },
  mst: { slug: 'mst', abbr: 'MST', dstAbbr: 'MDT', name: 'Mountain Time', iana: 'America/Denver', places: 'Denver, Salt Lake City, Calgary' },
  pst: { slug: 'pst', abbr: 'PST', dstAbbr: 'PDT', name: 'Pacific Time', iana: 'America/Los_Angeles', places: 'Los Angeles, San Francisco, Seattle, Vancouver' },
  cet: { slug: 'cet', abbr: 'CET', dstAbbr: 'CEST', name: 'Central European Time', iana: 'Europe/Paris', places: 'Paris, Berlin, Madrid, Rome, Amsterdam' },
  gst: { slug: 'gst', abbr: 'GST', name: 'Gulf Standard Time', iana: 'Asia/Dubai', places: 'Dubai, Abu Dhabi, Muscat' },
  sgt: { slug: 'sgt', abbr: 'SGT', name: 'Singapore Time', iana: 'Asia/Singapore', places: 'Singapore, Kuala Lumpur' },
  jst: { slug: 'jst', abbr: 'JST', name: 'Japan Standard Time', iana: 'Asia/Tokyo', places: 'Tokyo, Osaka, Seoul (KST is the same offset)' },
  aest: { slug: 'aest', abbr: 'AEST', dstAbbr: 'AEDT', name: 'Australian Eastern Time', iana: 'Australia/Sydney', places: 'Sydney, Melbourne, Canberra' },
};

export interface ZonePair {
  from: string;
  to: string;
  /** A sentence of context that is specific to this pair */
  note: string;
}

/** Pair pages that are generated at /<from>-to-<to>/ */
export const ZONE_PAIRS: ZonePair[] = [
  { from: 'ist', to: 'est', note: 'This is the most common conversion for Indian IT, BPO and freelance teams working with clients on the US East Coast.' },
  { from: 'est', to: 'ist', note: 'Use this when a US East Coast colleague or client proposes a time and you need to know what it means in India.' },
  { from: 'ist', to: 'pst', note: 'India and the US West Coast are almost on opposite sides of the clock, so the working days barely overlap. Early-morning or late-night calls are usual.' },
  { from: 'pst', to: 'ist', note: 'Silicon Valley and Seattle teams often schedule calls with India late in their afternoon or evening, which lands early the next morning in India.' },
  { from: 'ist', to: 'cst', note: 'Useful for teams working with companies in Texas, Chicago and the US Midwest.' },
  { from: 'cst', to: 'ist', note: 'Use this when someone in Chicago, Dallas or Houston proposes a time and you need it in Indian time.' },
  { from: 'gmt', to: 'ist', note: 'The UK switches between GMT in winter and BST in summer, so the gap with India changes by an hour twice a year.' },
  { from: 'ist', to: 'gmt', note: 'Indian and UK working days overlap in the Indian afternoon, which makes this one of the easiest international pairs to schedule.' },
  { from: 'utc', to: 'ist', note: 'Servers, logs, flight systems and APIs usually use UTC. India never changes its clocks, so the offset is always the same.' },
  { from: 'ist', to: 'utc', note: 'Handy for converting Indian times into the UTC timestamps used by servers, cloud dashboards and international deadlines.' },
  { from: 'est', to: 'pst', note: 'Both coasts change their clocks on the same dates, so the gap stays the same all year.' },
  { from: 'pst', to: 'est', note: 'Useful for scheduling between California and New York, and for working out East Coast release and broadcast times.' },
  { from: 'gst', to: 'ist', note: 'Common for the large Indian community in the UAE and for business between Dubai and India. Neither country uses daylight saving time.' },
  { from: 'ist', to: 'aest', note: 'Australia changes its clocks in the opposite season to the northern hemisphere, so the gap with India is largest during the Indian winter.' },
  { from: 'cet', to: 'ist', note: 'Covers most of mainland Europe, including Germany, France, the Netherlands, Spain and Italy.' },
  { from: 'ist', to: 'sgt', note: 'Singapore is a regional hub for many Indian companies. Neither country uses daylight saving time.' },
];

export const pairSlug = (p: { from: string; to: string }) => `${p.from}-to-${p.to}`;

/** Offset of `iana` from UTC at `date`, in minutes (e.g. +330 for India). */
export function offsetMinutes(iana: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: iana,
    hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** The instant at which the wall-clock time y-m-d h:min occurs in `iana`. */
export function zonedTimeToDate(y: number, m: number, d: number, h: number, min: number, iana: string): Date {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const off1 = offsetMinutes(iana, new Date(guess));
  let t = guess - off1 * 60000;
  const off2 = offsetMinutes(iana, new Date(t));
  if (off2 !== off1) t = guess - off2 * 60000;
  return new Date(t);
}

/** Parse "YYYY-MM-DDTHH:MM" (a datetime-local value) as a time in `iana`. */
export function parseLocalInput(value: string, iana: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return null;
  return zonedTimeToDate(+m[1], +m[2], +m[3], +m[4], +m[5], iana);
}

/** Calendar date (y, m, d) of `date` as seen in `iana`. */
export function zonedYMD(date: Date, iana: string): [number, number, number] {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: iana, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return [get('year'), get('month'), get('day')];
}

export function formatOffset(mins: number): string {
  const sign = mins < 0 ? '-' : '+';
  const a = Math.abs(mins);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}

/** "9 hours 30 minutes" */
export function formatDuration(mins: number): string {
  const a = Math.abs(mins);
  const h = Math.floor(a / 60);
  const m = a % 60;
  const hs = h ? `${h} hour${h === 1 ? '' : 's'}` : '';
  const ms = m ? `${m} minute${m === 1 ? '' : 's'}` : '';
  return [hs, ms].filter(Boolean).join(' ') || '0 hours';
}

/** Abbreviation in use for `zone` at `date` (EST vs EDT, etc.). */
export function abbrAt(zone: Zone, date: Date): string {
  if (!zone.dstAbbr) return zone.abbr;
  const [y] = zonedYMD(date, zone.iana);
  const jan = offsetMinutes(zone.iana, new Date(Date.UTC(y, 0, 15, 12)));
  const jul = offsetMinutes(zone.iana, new Date(Date.UTC(y, 6, 15, 12)));
  const standard = Math.min(jan, jul);
  return offsetMinutes(zone.iana, date) === standard ? zone.abbr : zone.dstAbbr;
}

/** Minutes that `to` is ahead of `from` at `date` (negative = behind). */
export function differenceMinutes(from: Zone, to: Zone, date: Date): number {
  return offsetMinutes(to.iana, date) - offsetMinutes(from.iana, date);
}

export function aheadBehindText(from: Zone, to: Zone, date: Date): string {
  const diff = differenceMinutes(from, to, date);
  const f = abbrAt(from, date);
  const t = abbrAt(to, date);
  if (diff === 0) return `${t} is the same time as ${f}`;
  return `${t} is ${formatDuration(diff)} ${diff > 0 ? 'ahead of' : 'behind'} ${f}`;
}

/** "9:00 AM" style label for a wall-clock hour/minute. */
export function clockLabel(h: number, m = 0): string {
  const suffix = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export interface TableRow {
  fromLabel: string;
  toLabel: string;
  /** -1 previous day, 0 same day, +1 next day (relative to the "from" date) */
  dayShift: number;
  fromHour: number;
  toHour: number;
}

/** Each whole hour of `day` (y, m, d in the "from" zone) converted to `to`. */
export function hourlyTable(from: Zone, to: Zone, y: number, m: number, d: number): TableRow[] {
  const rows: TableRow[] = [];
  const fromDay = Date.UTC(y, m - 1, d);
  for (let h = 0; h < 24; h++) {
    const instant = zonedTimeToDate(y, m, d, h, 0, from.iana);
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: to.iana, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(instant);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const toDay = Date.UTC(get('year'), get('month') - 1, get('day'));
    rows.push({
      fromHour: h,
      toHour: get('hour'),
      fromLabel: clockLabel(h),
      toLabel: clockLabel(get('hour'), get('minute')),
      dayShift: Math.round((toDay - fromDay) / 86400000),
    });
  }
  return rows;
}

/**
 * Hours of the "from" working day (9 AM – 6 PM) that also fall inside the
 * "to" working day. Returns "from" wall-clock hours.
 */
export function workingOverlap(rows: TableRow[], start = 9, end = 18): number[] {
  return rows
    .filter((r) => r.fromHour >= start && r.fromHour < end && r.toHour >= start && r.toHour < end)
    .map((r) => r.fromHour);
}

/** Difference in January and July of `year`, to describe DST changes. */
export function seasonalDifferences(from: Zone, to: Zone, year: number) {
  const jan = new Date(Date.UTC(year, 0, 15, 12));
  const jul = new Date(Date.UTC(year, 6, 15, 12));
  return {
    jan: { diff: differenceMinutes(from, to, jan), text: aheadBehindText(from, to, jan) },
    jul: { diff: differenceMinutes(from, to, jul), text: aheadBehindText(from, to, jul) },
  };
}
