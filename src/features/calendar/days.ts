import { addDays } from '@/features/booking';

import type { CalendarEvent } from './events';

// Calendar days are YYYY-MM-DD strings in the viewer's time zone. Moving between them is plain
// date arithmetic, so a clock change never adds or loses a day.

export const VIEWS = ['month', 'week', 'list'] as const;
export type CalendarView = (typeof VIEWS)[number];

const DAYS_PER_WEEK = 7;
const LOCALE = 'en-GB';
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_LENGTH = 7;
const DAY_INDEX = 8;

const asUtc = (day: string) => new Date(`${day}T00:00:00Z`);

function format(day: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: 'UTC' }).format(asUtc(day));
}

/** A real calendar day from the URL, or undefined ("2027-02-31" isn't one). */
export function parseDay(value: string | null) {
  if (!value || !ISO_DAY.test(value)) return undefined;
  const date = asUtc(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : undefined;
}

export const parseView = (value: string | null): CalendarView =>
  VIEWS.find((view) => view === value) ?? 'month';

/** The viewer's calendar day of a moment. */
export function dayOf(iso: string, timeZone?: string) {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).format(new Date(iso));
}

export const isSameMonth = (a: string, b: string) =>
  a.slice(0, MONTH_LENGTH) === b.slice(0, MONTH_LENGTH);

export const dayNumber = (day: string) => Number(day.slice(DAY_INDEX));

/** The Monday of a day's week. */
export function startOfWeek(day: string) {
  const sinceMonday = (asUtc(day).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return addDays(day, -sinceMonday);
}

export function weekOf(day: string) {
  const monday = startOfWeek(day);
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(monday, index));
}

const startOfMonth = (day: string) => `${day.slice(0, MONTH_LENGTH)}-01`;

/** The first day of the month `count` months away. */
function addMonths(day: string, count: number) {
  const date = asUtc(startOfMonth(day));
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, DAY_INDEX + 2);
}

/** Whole weeks, Monday to Sunday, that cover a day's month. */
export function weeksOfMonth(day: string) {
  const weeks: string[][] = [];
  const last = addDays(addMonths(day, 1), -1);
  for (let monday = startOfWeek(startOfMonth(day)); monday <= last;) {
    weeks.push(weekOf(monday));
    monday = addDays(monday, DAYS_PER_WEEK);
  }
  return weeks;
}

/** The day the arrows go to: a week on or back, or the first of the next or last month. */
export function step(view: CalendarView, day: string, direction: 1 | -1) {
  return view === 'week' ? addDays(day, direction * DAYS_PER_WEEK) : addMonths(day, direction);
}

/** "January 2027", or the week's "25 – 31 January 2027" / "25 January – 1 February 2027". */
export function periodLabel(view: CalendarView, day: string) {
  const month = { month: 'long', year: 'numeric' } as const;
  if (view !== 'week') return format(day, month);
  const [from = day, to = day] = [startOfWeek(day), addDays(startOfWeek(day), DAYS_PER_WEEK - 1)];
  const start = isSameMonth(from, to)
    ? String(dayNumber(from))
    : format(from, { day: 'numeric', month: 'long' });
  return `${start} – ${format(to, { day: 'numeric', ...month })}`;
}

/** "Mon" */
export const weekdayLabel = (day: string) => format(day, { weekday: 'short' });

/** "Tuesday, 26 January" */
export function longDay(day: string) {
  return `${format(day, { weekday: 'long' })}, ${format(day, { day: 'numeric', month: 'long' })}`;
}

export type EventsByDay = ReadonlyMap<string, CalendarEvent[]>;

export function groupByDay(events: readonly CalendarEvent[], timeZone?: string): EventsByDay {
  const days = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const day = dayOf(event.startsAt, timeZone);
    const onDay = days.get(day);
    if (onDay) onDay.push(event);
    else days.set(day, [event]);
  }
  return days;
}
