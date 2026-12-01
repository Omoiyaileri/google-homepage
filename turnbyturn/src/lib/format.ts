export const TIME_ZONE = "Africa/Lagos";
export const LOCALE = "en-NG";

const nairaFmt = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const nairaFmtKobo = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compactFmt = new Intl.NumberFormat(LOCALE, { notation: "compact", maximumFractionDigits: 1 });
const intFmt = new Intl.NumberFormat(LOCALE);

/** ₦12,500 */
export function naira(amount: number, opts: { kobo?: boolean } = {}): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return `${sign}₦${opts.kobo ? nairaFmtKobo.format(abs) : nairaFmt.format(Math.round(abs))}`;
}

/** ₦58M */
export function nairaCompact(amount: number): string {
  return `₦${compactFmt.format(amount)}`;
}

export function int(n: number): string {
  return intFmt.format(n);
}

const dateFmt = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, day: "2-digit", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false });
const dayFmt = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, weekday: "short" });
const isoDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

/** 01 Dec 2026 */
export function fmtDate(ms: number): string {
  return dateFmt.format(ms);
}

/** 21:00 */
export function fmtTime(ms: number): string {
  return timeFmt.format(ms);
}

/** 01 Dec 2026, 21:00 WAT */
export function fmtDateTime(ms: number): string {
  return `${dateFmt.format(ms)}, ${timeFmt.format(ms)} WAT`;
}

/** Wed */
export function fmtWeekday(ms: number): string {
  return dayFmt.format(ms);
}

/** 2026-12-01 in Lagos time — for <input type="date"> values and day grouping. */
export function isoDay(ms: number): string {
  return isoDayFmt.format(ms);
}

/** Start of a Lagos calendar day (yyyy-mm-dd) as epoch ms. WAT is UTC+1 with no DST. */
export function lagosDayStart(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00+01:00`);
}

export function pad(n: number, width = 2): string {
  return String(n).padStart(width, "0");
}

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** "2d 4h", "3h 12m", "4m 05s" */
export function fmtDurationShort(ms: number): string {
  const { days, hours, minutes, seconds } = splitDuration(ms);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${pad(minutes)}m`;
  return `${minutes}m ${pad(seconds)}s`;
}

/** +234 801 234 5678 */
export function fmtPhone(national10: string): string {
  const d = national10.replace(/\D/g, "");
  if (d.length !== 10) return `+234 ${d}`;
  return `+234 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}

/**
 * Normalise a Nigerian mobile number to its 10-digit national form (without the leading 0).
 * Accepts 08012345678, 8012345678, +2348012345678, 2348012345678.
 */
export function normalisePhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  if (!/^[789][01]\d{8}$/.test(d)) return null;
  return d;
}

export function initials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || "TB";
}
