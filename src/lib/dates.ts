import { zoneName } from '@/lib/time-zone';

type FormatOptions = { locale?: string; timeZone?: string };

const DAY_LOCALE = 'en-GB';
const CLOCK_LOCALE = 'en-US';
const MINUTE_MS = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;
const DAY_MS = MINUTES_PER_DAY * MINUTE_MS;
/** A weekday name alone is clear for the next six days; after that it needs its date. */
const WEEKDAY_ONLY_DAYS = 6;
const NOON = 12;
const EVENING = 17;

/** "Saturday, 28 November" (D·00), in the member's own time zone. */
export function formatToday(now: Date, { locale = DAY_LOCALE, timeZone }: FormatOptions = {}) {
  const parts = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone,
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ??
    /* istanbul ignore next -- formatToParts always has weekday, day and month parts */ '';
  // Built from parts so the comma sits after the weekday whatever the locale's own order.
  return `${part('weekday')}, ${part('day')} ${part('month')}`;
}

// Everything below is in the browser's time zone unless a test passes one.

/** "Thu 26 Nov" */
export function formatDay(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat(DAY_LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone,
  })
    .format(new Date(iso))
    .replace(',', '');
}

/** "26 Nov" */
export function formatDayAndMonth(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat(DAY_LOCALE, { day: 'numeric', month: 'short', timeZone }).format(
    new Date(iso),
  );
}

/** "22 Nov 2026" */
export function formatDate(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat(DAY_LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  }).format(new Date(iso));
}

/** "Fri 27 Nov 2026" */
export function formatDayWithYear(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat(DAY_LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  })
    .format(new Date(iso))
    .replace(',', '');
}

/** "November 2026" */
export function formatMonth(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat(DAY_LOCALE, {
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(new Date(iso));
}

/** "10:30 AM" */
export function formatClock(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat(CLOCK_LOCALE, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(new Date(iso));
}

function withZone(text: string, timeZone?: string) {
  const zone = zoneName(timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
  return zone ? `${text} ${zone}` : text;
}

/** "10:30 AM ET" */
export function formatTime(iso: string, timeZone?: string) {
  return withZone(formatClock(iso, timeZone), timeZone);
}

/** "7:00–8:00 PM ET", or "11:30 AM–12:30 PM ET" across noon. */
export function formatTimeRange(startIso: string, endIso: string, timeZone?: string) {
  const [start = '', startHalf] = formatClock(startIso, timeZone).split(/\s/);
  const end = formatClock(endIso, timeZone);
  const isSameHalf = startHalf !== undefined && end.endsWith(startHalf);
  return withZone(`${start}${isSameHalf ? '' : ` ${startHalf}`}–${end}`, timeZone);
}

function calendarDay(date: Date, timeZone?: string) {
  const day = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).format(date);
  return Date.parse(`${day}T00:00:00Z`);
}

/** How many midnights away a time is: 0 today, 1 tomorrow. */
export function daysUntil(iso: string, now: Date, timeZone?: string) {
  return Math.round((calendarDay(new Date(iso), timeZone) - calendarDay(now, timeZone)) / DAY_MS);
}

/** "today", "tomorrow", "on Thursday", or "on Thu 10 Dec" when it's a week or more away. */
export function dayPhrase(iso: string, now: Date, timeZone?: string) {
  const days = daysUntil(iso, now, timeZone);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days > 1 && days <= WEEKDAY_ONLY_DAYS) {
    const weekday = new Intl.DateTimeFormat(DAY_LOCALE, { weekday: 'long', timeZone });
    return `on ${weekday.format(new Date(iso))}`;
  }
  return `on ${formatDay(iso, timeZone)}`;
}

function hourOf(date: Date, timeZone?: string) {
  return Number(
    new Intl.DateTimeFormat(DAY_LOCALE, { hour: '2-digit', hourCycle: 'h23', timeZone }).format(
      date,
    ),
  );
}

/** Evening from 5 PM, as the booking times group them. */
export function isEvening(date: Date, timeZone?: string) {
  return hourOf(date, timeZone) >= EVENING;
}

/** "Good morning", "Good afternoon" or "Good evening" */
export function greeting(now: Date, timeZone?: string) {
  if (isEvening(now, timeZone)) return 'Good evening';
  return hourOf(now, timeZone) < NOON ? 'Good morning' : 'Good afternoon';
}

/** Whole minutes from now until a time; 0 once it has passed. */
export function minutesUntil(iso: string, now: Date) {
  return Math.max(0, Math.ceil((Date.parse(iso) - now.getTime()) / MINUTE_MS));
}

/** The countdown tiles: days, hours and minutes left. */
export function countdownParts(iso: string, now: Date) {
  const minutes = minutesUntil(iso, now);
  return {
    days: Math.floor(minutes / MINUTES_PER_DAY),
    hours: Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR),
    minutes: minutes % MINUTES_PER_HOUR,
  };
}

/** "8 min", "2h" or "2h 14m" */
export function formatWait(iso: string, now: Date) {
  const total = minutesUntil(iso, now);
  if (total < MINUTES_PER_HOUR) return `${total} min`;
  const minutes = total % MINUTES_PER_HOUR;
  return `${Math.floor(total / MINUTES_PER_HOUR)}h${minutes ? ` ${minutes}m` : ''}`;
}
