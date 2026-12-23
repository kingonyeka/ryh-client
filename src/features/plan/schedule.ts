import type { SelectOption } from '@/components/ui/SelectField';
import { addDays } from '@/features/booking';
import type { PlanSchedule } from '@/features/reports';
import { formatDay } from '@/lib/dates';

// C·A2 "Add to your plan": how often, when to remind, for how long; and the line C·A1 shows
// once it's in the plan ("Daily · 7:00 AM · until Thu 7 Jan").

/** ISO weekdays, Monday first. */
export const DAYS = [
  { day: 1, short: 'Mon', name: 'Monday' },
  { day: 2, short: 'Tue', name: 'Tuesday' },
  { day: 3, short: 'Wed', name: 'Wednesday' },
  { day: 4, short: 'Thu', name: 'Thursday' },
  { day: 5, short: 'Fri', name: 'Friday' },
  { day: 6, short: 'Sat', name: 'Saturday' },
  { day: 7, short: 'Sun', name: 'Sunday' },
] as const;

export const EVERY_DAY: readonly number[] = DAYS.map(({ day }) => day);
export const WEEKDAYS: readonly number[] = [1, 2, 3, 4, 5];

export type Frequency = 'every_day' | 'weekdays' | 'pick';

export const FREQUENCIES: readonly { value: Frequency; label: string }[] = [
  { value: 'every_day', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'pick', label: 'Pick days' },
];

const sameDays = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((day) => b.includes(day));

export function frequencyOf(days: readonly number[]): Frequency {
  if (sameDays(days, EVERY_DAY)) return 'every_day';
  if (sameDays(days, WEEKDAYS)) return 'weekdays';
  return 'pick';
}

/** The days sent for a choice; "Pick days" sends the picked ones, in week order. */
export function daysFor(frequency: Frequency, picked: readonly number[]): number[] {
  if (frequency === 'every_day') return [...EVERY_DAY];
  if (frequency === 'weekdays') return [...WEEKDAYS];
  return [...picked].sort((a, b) => a - b);
}

export const DEFAULT_REMIND_AT = '07:00';
/** The select's value for "No reminder" (sent as null). */
export const NO_REMINDER = '';
const FIRST_REMINDER_HOUR = 5;
const LAST_REMINDER_HOUR = 22;
const REMINDER_STEP_MINUTES = 30;
const MINUTES_PER_HOUR = 60;
const NOON = 12;

/** "07:00" → "7:00 AM" */
export function formatReminder(remindAt: string) {
  const [hours = 0, minutes = 0] = remindAt.split(':').map(Number);
  const hour12 = hours % NOON || NOON;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${hours < NOON ? 'AM' : 'PM'}`;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** Every half hour from 5:00 AM to 10:00 PM, after "No reminder". */
export function reminderOptions(): SelectOption[] {
  const times: SelectOption[] = [];
  const last = LAST_REMINDER_HOUR * MINUTES_PER_HOUR;
  for (let at = FIRST_REMINDER_HOUR * MINUTES_PER_HOUR; at <= last; at += REMINDER_STEP_MINUTES) {
    const value = `${pad(Math.floor(at / MINUTES_PER_HOUR))}:${pad(at % MINUTES_PER_HOUR)}`;
    times.push({ value, label: formatReminder(value) });
  }
  return [{ value: NO_REMINDER, label: 'No reminder' }, ...times];
}

export const NEXT_VISIT = 'next_visit';
const DAYS_PER_WEEK = 7;
export const DEFAULT_SUGGESTED_WEEKS = 2;

/** "2 weeks · suggested", twice as long, and "Until my next visit" when one is booked. */
export function lengthOptions(suggestedWeeks: number, hasNextVisit: boolean) {
  const options = [
    { value: String(suggestedWeeks), label: `${suggestedWeeks} weeks · suggested` },
    { value: String(suggestedWeeks * 2), label: `${suggestedWeeks * 2} weeks` },
  ];
  return hasNextVisit ? [...options, { value: NEXT_VISIT, label: 'Until my next visit' }] : options;
}

/** What POST /plan/items gets as `until`: the last day ("YYYY-MM-DD"), or "next_visit". */
export function untilFor(length: string, today: string) {
  return length === NEXT_VISIT ? NEXT_VISIT : addDays(today, Number(length) * DAYS_PER_WEEK);
}

/** The length choice that gave a saved schedule, for "Change"; else the suggested one. */
export function lengthOf(schedule: PlanSchedule, options: readonly { value: string }[]) {
  const match = options.find(
    ({ value }) => value !== NEXT_VISIT && untilFor(value, schedule.startsOn) === schedule.until,
  );
  return match?.value ?? options[0]?.value ?? String(DEFAULT_SUGGESTED_WEEKS);
}

/** "Thu 7 Jan" for a date without a time. */
export function formatDateOnly(date: string) {
  return formatDay(`${date}T12:00:00Z`, 'UTC');
}

function daysText(days: readonly number[]) {
  const frequency = frequencyOf(days);
  if (frequency === 'every_day') return 'Daily';
  if (frequency === 'weekdays') return 'Weekdays';
  return DAYS.filter(({ day }) => days.includes(day))
    .map(({ short }) => short)
    .join(', ');
}

/** "Daily · 7:00 AM · until Thu 7 Jan" (C·A1). */
export function scheduleLine({ days, remindAt, until }: PlanSchedule) {
  return [
    daysText(days),
    remindAt && formatReminder(remindAt),
    until && `until ${formatDateOnly(until)}`,
  ]
    .filter(Boolean)
    .join(' · ');
}
