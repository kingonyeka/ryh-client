import { formatDay, formatMonth, formatTime } from '@/lib/dates';

// Coaching's dates and lengths, in the browser's time zone with the zone shown (CLAUDE: times in
// the patient's own zone).

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const LOCALE = 'en-GB';

/** "Tue 26 Jan · 7:00 PM ET" */
export function dayAndTime(iso: string) {
  return `${formatDay(iso)} · ${formatTime(iso)}`;
}

/** "58 min", or "1 h 38 min" from an hour. */
export function formatMinutes(totalMinutes: number) {
  const minutes = Math.round(totalMinutes);
  if (minutes < MINUTES_PER_HOUR) return `${minutes} min`;
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function secondsToMinutes(seconds: number) {
  return Math.round(seconds / SECONDS_PER_MINUTE);
}

/** "TUE" over "26" (MT·03): the weekday and the day of the month. */
export function weekdayAndDay(iso: string) {
  const date = new Date(iso);
  return {
    weekday: new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(date),
    day: new Intl.DateTimeFormat(LOCALE, { day: 'numeric' }).format(date),
  };
}

/** Items grouped under "January 2027", in order. */
export function byMonth<T>(items: readonly T[], dateOf: (item: T) => string) {
  const groups: { month: string; items: T[] }[] = [];
  for (const item of items) {
    const month = formatMonth(dateOf(item));
    const last = groups.at(-1);
    if (last?.month === month) last.items.push(item);
    else groups.push({ month, items: [item] });
  }
  return groups;
}

/** "Tuesdays" from a class's date. */
export function weekdays(iso: string) {
  return `${new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(iso))}s`;
}

/** "the January cohort" from "January 2027" (cohort names carry their year). */
export function cohortLabel(name: string) {
  return `${name.split(' ')[0] ?? name} cohort`;
}

const BYTES_PER_KB = 1000;
const BYTES_PER_MB = 1_000_000;

/** "84 KB", "1.8 MB" */
export function fileSize(bytes: number) {
  if (bytes < BYTES_PER_MB) return `${Math.max(1, Math.round(bytes / BYTES_PER_KB))} KB`;
  return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
}
