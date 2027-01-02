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

/** Dr. Dieter's zone: the admin sets his hours in it. */
export const CLINIC_TIME_ZONE = 'America/Chicago';

const zoneLabel = (zone: string) =>
  TIME_ZONES.find((known) => known.value === zone)?.label ??
  zone.split('/').pop()?.replace(/_/g, ' ') ??
  zone;

/**
 * The list for the select: the viewer's zone first (added if it isn't already there) and marked
 * "your time"; Dr. Dieter's zone marked too.
 */
export function timeZoneOptions(viewerZone: string | undefined) {
  const mark = (zone: string, label: string) => {
    const notes = [
      zone === viewerZone && 'your time',
      zone === CLINIC_TIME_ZONE && "Dr. Dieter's time",
    ].filter(Boolean);
    return { value: zone, label: notes.length ? `${label} · ${notes.join(', ')}` : label };
  };
  const known = TIME_ZONES.some((zone) => zone.value === viewerZone);
  const options = TIME_ZONES.map((zone) => mark(zone.value, zone.label));
  if (!viewerZone) return options;
  if (known) {
    return [
      ...options.filter((zone) => zone.value === viewerZone),
      ...options.filter((zone) => zone.value !== viewerZone),
    ];
  }
  return [mark(viewerZone, zoneLabel(viewerZone)), ...options];
}

/** How many hours `timeZone`'s clocks are ahead of `of`'s at `now` (negative: behind). */
export function hoursAhead(timeZone: string, of: string, now = new Date()) {
  const clock = (zone: string) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    }).formatToParts(now);
    const read = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((part) => part.type === type)?.value);
    return Date.UTC(read('year'), read('month') - 1, read('day'), read('hour'), read('minute'));
  };
  return (clock(timeZone) - clock(of)) / (60 * 60 * 1000);
}

/**
 * The line under the time zone: which zone the times are in, and how it relates to Dr. Dieter's
 * (the admin shows his hours in his zone, so a Lagos "Sunday 1 am" is his Saturday evening).
 */
export function zoneHint(timeZone: string, now = new Date()) {
  if (timeZone === CLINIC_TIME_ZONE) return "Times are in Dr. Dieter's time, Central Time (CT).";
  const gap = hoursAhead(timeZone, CLINIC_TIME_ZONE, now);
  const shown = `Times are in ${zoneLabel(timeZone)}.`;
  if (gap === 0) return `${shown} That's the same as Dr. Dieter's time (CT).`;
  const hours = Math.abs(gap);
  const unit = hours === 1 ? 'hour' : 'hours';
  return `${shown} Dr. Dieter is on Central Time (CT), ${hours} ${unit} ${gap > 0 ? 'behind' : 'ahead'}.`;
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
