import { formatDate, formatDayAndMonth } from '@/lib/dates';

import { DAYS_TO_CHANGE_MIND } from './constants';

const DAY_MS = 24 * 60 * 60 * 1000;
const GRACE_MS = DAYS_TO_CHANGE_MIND * DAY_MS;

// In the account's time zone, like the emails, so both name the same day.

/** "13 Jan 2027": the day the account is erased. */
export function deletionDay(scheduledFor: string, timeZone: string | null) {
  return formatDate(scheduledFor, timeZone ?? undefined);
}

/** The day it would be erased if it were confirmed now. */
export function deletionDayFrom(now: Date, timeZone: string | null) {
  return deletionDay(new Date(now.getTime() + GRACE_MS).toISOString(), timeZone);
}

/** "14 Dec": when they asked. The API only sends the end of the 30 days. */
export function requestedDay(scheduledFor: string, timeZone: string | null) {
  const requestedAt = new Date(Date.parse(scheduledFor) - GRACE_MS).toISOString();
  return formatDayAndMonth(requestedAt, timeZone ?? undefined);
}
