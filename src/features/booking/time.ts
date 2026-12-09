import type { AvailabilityDay, Slot } from './schemas';

// Dates here are calendar days (YYYY-MM-DD) in the time zone chosen on "Pick a time"; the API
// sends every time in UTC with labels in that zone.

const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const DAYS_PER_WEEK = 7;
/** Bookings open up to 60 days ahead (references/api-reference.md). */
export const BOOKING_WINDOW_DAYS = 60;

export const DEFAULT_TIME_ZONE = 'America/New_York';

/** The zones offered, besides the viewer's own (user: viewer's zone preselected). */
export const TIME_ZONES = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (UK)' },
  { value: 'Africa/Lagos', label: 'Lagos (WAT)' },
] as const;

/** The list for the select, with the viewer's zone added (first) if it isn't already there. */
export function timeZoneOptions(viewerZone: string | undefined) {
  const known = TIME_ZONES.some((zone) => zone.value === viewerZone);
  if (!viewerZone || known) return [...TIME_ZONES];
  const city = viewerZone.split('/').pop()?.replace(/_/g, ' ') ?? viewerZone;
  return [{ value: viewerZone, label: `${city} (your time)` }, ...TIME_ZONES];
}

/** Today's date in `timeZone`. */
export function todayIn(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return new Date(date.getTime() + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (both YYYY-MM-DD). */
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY);
}

const utcFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' });

/** "November 23 – 29, 2026", or "November 30 – December 6, 2026" across months. */
export function weekLabel(from: string, to: string) {
  const start = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  const month = utcFormat({ month: 'long' });
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  const startText = `${month.format(start)} ${start.getUTCDate()}`;
  const endText = sameMonth ? `${end.getUTCDate()}` : `${month.format(end)} ${end.getUTCDate()}`;
  return `${startText} – ${endText}, ${end.getUTCFullYear()}`;
}

/** "Tuesday" for a YYYY-MM-DD date. */
export function weekdayName(isoDate: string) {
  return utcFormat({ weekday: 'long' }).format(new Date(`${isoDate}T00:00:00Z`));
}

const PERIODS = ['morning', 'afternoon', 'evening'] as const;

/** A day's times grouped as "Tuesday morning", "Tuesday afternoon"… (empty groups left out). */
export function groupByPeriod(day: AvailabilityDay): { title: string; slots: Slot[] }[] {
  const weekday = weekdayName(day.date);
  return PERIODS.map((period) => ({
    title: `${weekday} ${period}`,
    slots: day.slots.filter((slot) => slot.period === period),
  })).filter((group) => group.slots.length > 0);
}

/** The day to show first: the first with free times, else the first day. */
export function firstOpenDay(days: readonly AvailabilityDay[]) {
  return days.find((day) => day.open > 0)?.date ?? days[0]?.date;
}
