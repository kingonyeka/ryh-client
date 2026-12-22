import type { MemberBooking } from './schemas';

/** Where a consultation stands, in the words the pages use. */
export type VisitStatus =
  | 'upcoming'
  /** In the waiting room or on the call, or it has just ended. */
  | 'now'
  | 'completed'
  /** They never came. */
  | 'no-show'
  /** They waited, but the call didn't happen. */
  | 'missed'
  | 'cancelled'
  /** Paid for a time someone else got first; the care team sorts it out. */
  | 'conflict'
  /** Booked by the care team, or left half way: not paid yet. */
  | 'unpaid'
  | 'expired';

const BOOKING_STATUS: Record<string, VisitStatus> = {
  cancelled: 'cancelled',
  conflict: 'conflict',
  held: 'unpaid',
  expired: 'expired',
};

const VISIT_STATE: Record<string, VisitStatus> = {
  waiting: 'now',
  admitted: 'now',
  in_progress: 'now',
  completed: 'completed',
  no_show: 'no-show',
  missed: 'missed',
};

export function visitStatus(booking: MemberBooking, now: Date): VisitStatus {
  const fromBooking = BOOKING_STATUS[booking.status];
  if (fromBooking) return fromBooking;
  const fromVisit = booking.visit ? VISIT_STATE[booking.visit.state] : undefined;
  if (fromVisit) return fromVisit;
  // Still "scheduled" after its end: the API closes it within minutes.
  return Date.parse(booking.endsAt) <= now.getTime() ? 'now' : 'upcoming';
}

/** Worked out from the opening time too, so it opens on a page that's been left open. */
export function canJoin({ visit, endsAt }: MemberBooking, now: Date) {
  if (!visit) return false;
  const isOpenNow =
    Date.parse(visit.checkInFrom) <= now.getTime() && Date.parse(endsAt) > now.getTime();
  return visit.canCheckIn || isOpenNow;
}

export const CONSULTATIONS_HREF = '/consultations';
export const consultationHref = (id: string) => `${CONSULTATIONS_HREF}/${encodeURIComponent(id)}`;
/** Consent, camera check, waiting room and the call itself. */
export const visitHref = (id: string) => `${consultationHref(id)}/visit`;
/** RV·01 `stars`: the stars tapped on Call ended or Home, picked already. */
export const REVIEW_STARS_PARAM = 'stars';
export const reviewHref = (id: string, stars?: number) =>
  `${consultationHref(id)}/review${stars ? `?${REVIEW_STARS_PARAM}=${stars}` : ''}`;
