import { BOOK_CONSULTATION_HREF, OPTION_PARAM } from '@/features/checkout';
import { formatDay, formatTime } from '@/lib/dates';

import type { MemberBooking } from './schemas';
import { consultationHref } from './visit-state';

// Moving and cancelling a visit (references/api-reference.md → The visit): free until some hours
// before, moved a few times at most. Staff set both limits, and the visit carries them. When
// Dr. Dieter locks the date, neither applies.

export type ChangeState =
  | 'open'
  /** Past the free limit: only the care team can change it. */
  | 'too-late'
  /** Moved as often as the rules allow. */
  | 'no-moves-left'
  /** Started, over or not booked. */
  | 'closed';

/** The API's own defaults, for a visit that came without its rules. */
const DEFAULT_RULES = { freeUntilHours: 24, maxReschedules: 2 };

export const changeRules = ({ visit }: MemberBooking) => visit?.cancellation ?? DEFAULT_RULES;

/** "24 hours", "1 hour" */
export const hoursText = (hours: number) => `${hours} hour${hours === 1 ? '' : 's'}`;

const FEW_TIMES: Partial<Record<number, string>> = { 1: 'once', 2: 'twice' };
/** "once", "twice", "3 times" */
export const timesText = (times: number) => FEW_TIMES[times] ?? `${times} times`;

export function cancelState({ visit, startsAt }: MemberBooking, now: Date): ChangeState {
  const isAhead = Date.parse(startsAt) > now.getTime();
  if (!visit || visit.state !== 'scheduled' || !isAhead) return 'closed';
  if (visit.rebookRequested) return 'open';
  // The time is checked too: the page may have been open since before the limit.
  const isPastLimit = Date.parse(visit.changeBy) <= now.getTime();
  return visit.canCancel && !isPastLimit ? 'open' : 'too-late';
}

export function rescheduleState(booking: MemberBooking, now: Date): ChangeState {
  const state = cancelState(booking, now);
  return state === 'open' && !booking.visit?.canReschedule ? 'no-moves-left' : state;
}

/** What a refused change says about the visit. */
export const CLOSED_BY_ERROR: Partial<Record<string, Exclude<ChangeState, 'open'>>> = {
  too_late_to_change: 'too-late',
  reschedule_limit: 'no-moves-left',
  visit_started: 'closed',
  visit_not_booked: 'closed',
};

/** Booked by the care team only (free); patients can't book one themselves. */
export const isFollowUp = ({ visitType }: MemberBooking) => visitType.key === 'follow_up';

/** "follow-up" or "Fit Consultation", inside a sentence. */
export const visitNoun = (booking: MemberBooking) =>
  isFollowUp(booking) ? 'follow-up' : booking.visitType.shortName;

/**
 * The type whose free times to show. TODO(api): GET /consultations/availability takes fit and
 * strategy only, so a follow-up (20 min) is offered the fit times (30 min), where it always fits.
 */
export const slotTypeOf = ({ visitType }: MemberBooking) =>
  visitType.key === 'strategy' ? 'strategy' : 'fit';

/** The same consultation, preselected on "Choose". */
export const bookAgainHref = ({ visitType }: MemberBooking) =>
  `${BOOK_CONSULTATION_HREF}&${OPTION_PARAM}=${encodeURIComponent(visitType.key)}`;

/** "Thu 10 Dec · 10:30 AM ET" */
export const formatWhen = (iso: string, timeZone?: string) =>
  `${formatDay(iso, timeZone)} · ${formatTime(iso, timeZone)}`;

// What the steps hand each other, in the URL so Back and a refresh keep it.
/** The new time picked. */
export const STARTS_AT_PARAM = 'startsAt';
/** The time they had before. */
export const WAS_PARAM = 'was';
/** A time someone else booked first. */
export const TAKEN_PARAM = 'taken';
/** The time zone chosen on "Pick a new time", when it isn't the browser's. */
const ZONE_PARAM = 'zone';

type ChangeParams = Partial<
  Record<typeof STARTS_AT_PARAM | typeof WAS_PARAM | typeof TAKEN_PARAM | typeof ZONE_PARAM, string>
>;

function withParams(path: string, params: ChangeParams) {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) if (value) search.set(name, value);
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

/** The path is fixed by the API's "Please pick a new time" email. */
export const rescheduleHref = (id: string, params: ChangeParams = {}) =>
  withParams(`${consultationHref(id)}/reschedule`, params);
export const confirmHref = (id: string, params: ChangeParams) =>
  withParams(`${consultationHref(id)}/reschedule/confirm`, params);
export const rescheduledHref = (id: string, params: ChangeParams = {}) =>
  withParams(`${consultationHref(id)}/rescheduled`, params);
export const cancelledHref = (id: string) => `${consultationHref(id)}/cancelled`;

type SearchParams = { get: (name: string) => string | null };

/** A time from the URL, or undefined when it's missing or not one. */
export function readTime(params: SearchParams, name: string) {
  const time = Date.parse(params.get(name) ?? '');
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}

/** A time zone from the URL, or undefined when it's missing or not one. */
export function readZone(params: SearchParams) {
  const zone = params.get(ZONE_PARAM);
  if (!zone) return undefined;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return zone;
  } catch {
    return undefined;
  }
}

/** Why they cancel (RS·04). Sent to the care team in these words. */
export const CANCEL_REASONS = [
  'Feeling unwell',
  "Don't need it now",
  'Schedule conflict',
  'Other',
] as const;

// The API takes one text of 2 to 500 characters: the reason and the note share it.
const REASON_MIN_LENGTH = 2;
export const CANCEL_NOTE_MAX_LENGTH = 450;

export function cancelReasonText(reason: string | undefined, note: string) {
  const text = [reason, note.trim()].filter(Boolean).join(': ');
  return text.length < REASON_MIN_LENGTH ? undefined : text;
}
