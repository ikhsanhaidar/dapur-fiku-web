// Semua aturan tanggal mengikuti WIB (UTC+7, tanpa DST), bukan zona waktu perangkat.
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type DateRules = { cutoffTime: string; maxDaysAhead: number; closedDates: string[] };

function parseTime(time: string): { hours: number; minutes: number } {
  const [hours, minutes] = time.split(":").map(Number);
  return { hours, minutes };
}

function toIso(utcMs: number): string {
  return new Date(utcMs).toISOString().slice(0, 10);
}

function isoToUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

export function availableDates(now: Date, rules: DateRules): string[] {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS);
  const todayMs = Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate());
  const nowMinutes = wib.getUTCHours() * 60 + wib.getUTCMinutes();
  const cutoff = parseTime(rules.cutoffTime);
  const firstOffset = nowMinutes < cutoff.hours * 60 + cutoff.minutes ? 1 : 2;

  const closed = new Set(rules.closedDates);
  const dates: string[] = [];
  for (let offset = firstOffset; offset <= rules.maxDaysAhead; offset++) {
    const date = toIso(todayMs + offset * DAY_MS);
    if (!closed.has(date)) dates.push(date);
  }
  return dates;
}

export function cutoffFor(date: string, cutoffTime: string): Date {
  const { hours, minutes } = parseTime(cutoffTime);
  const previousDayMs = isoToUtcMs(date) - DAY_MS;
  return new Date(previousDayMs + (hours * 60 + minutes) * 60 * 1000 - WIB_OFFSET_MS);
}

export function nextDeadline(now: Date, rules: DateRules): { date: string; deadline: Date } | null {
  const [date] = availableDates(now, rules);
  return date ? { date, deadline: cutoffFor(date, rules.cutoffTime) } : null;
}

function parts(date: string, options: Intl.DateTimeFormatOptions): Record<string, string> {
  const formatted = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...options }).formatToParts(
    new Date(isoToUtcMs(date)),
  );
  return Object.fromEntries(formatted.map((p) => [p.type, p.value.replace(/\.$/, "")]));
}

export function formatDateLong(date: string): string {
  const p = parts(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
}

export function formatDateChip(date: string): { weekday: string; day: string; month: string } {
  const p = parts(date, { weekday: "short", day: "numeric", month: "short" });
  return { weekday: p.weekday, day: p.day, month: p.month };
}
