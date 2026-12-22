import type { SelectOption } from '@/components/ui/SelectField';
import { formatClock, formatDay } from '@/lib/dates';

/** Today and the 13 days before it (slice 7, user: dropdowns as drawn, no future). */
export const DATE_CHOICES = 14;
/** Times go in 5-minute steps. */
export const TIME_STEP_MINUTES = 5;

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;
const pad = (value: number) => String(value).padStart(2, '0');

/** "2027-01-05", in the browser's time zone. */
export function dateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "07:40", in the browser's time zone. */
export function timeKey(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function daysBefore(now: Date, days: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
}

/** The moment a date and a time picked in the drawer stand for. */
export function toTakenAt(date: string, time: string) {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

/** "Today · Tue 5 Jan", "Yesterday · Mon 4 Jan", "Sun 3 Jan". */
function dateLabel(date: Date, now: Date) {
  const day = formatDay(date.toISOString());
  if (dateKey(date) === dateKey(now)) return `Today · ${day}`;
  if (dateKey(date) === dateKey(daysBefore(now, 1))) return `Yesterday · ${day}`;
  return day;
}

/** The days to pick from, newest first; an entry being edited keeps its own day even if older. */
export function dateOptions(now: Date, keep?: Date): SelectOption[] {
  const days = Array.from({ length: DATE_CHOICES }, (_, index) => daysBefore(now, index));
  if (keep && !days.some((day) => dateKey(day) === dateKey(keep))) {
    days.push(new Date(keep.getFullYear(), keep.getMonth(), keep.getDate()));
  }
  return days.map((day) => ({ value: dateKey(day), label: dateLabel(day, now) }));
}

/** Now, rounded down to the 5-minute step: the drawer's first time. */
export function roundedNow(now: Date) {
  const minutes = now.getMinutes() - (now.getMinutes() % TIME_STEP_MINUTES);
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), minutes);
}

/**
 * Every 5 minutes of the day, as "7:40 AM"; today stops at now (no weigh-ins in the future). An
 * entry's own time stays in the list when it's off the 5-minute steps.
 */
export function timeOptions(date: string, now: Date, keep?: string): SelectOption[] {
  const isToday = date === dateKey(now);
  const limit = isToday ? now.getHours() * MINUTES_PER_HOUR + now.getMinutes() : MINUTES_PER_DAY;
  const values: string[] = [];
  for (let minute = 0; minute < MINUTES_PER_DAY && minute <= limit; minute += TIME_STEP_MINUTES) {
    values.push(`${pad(Math.floor(minute / MINUTES_PER_HOUR))}:${pad(minute % MINUTES_PER_HOUR)}`);
  }
  if (keep && !values.includes(keep)) values.push(keep);
  values.sort();
  return values.map((value) => ({
    value,
    label: formatClock(toTakenAt(date, value).toISOString()),
  }));
}
