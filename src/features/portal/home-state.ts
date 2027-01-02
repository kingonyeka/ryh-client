import type { BookingList, MemberBooking } from '@/features/consultations';
import type { ClassSession, Enrolment } from '@/features/enrollment';
import type { Certificate, MyCourses } from '@/features/learning';

import { daysUntil } from '@/lib/dates';

const DAY_MS = 24 * 60 * 60 * 1000;
/** How long "You did it" leads the page after the certificate (user, 2026-12-12). */
const CELEBRATE_DAYS = 30;
const CONFIRMED = 'confirmed';
const PROGRAM_CERTIFICATE = 'program';
/** Visit states in which the waiting room or the call can still be joined. */
const JOINABLE_STATES = ['scheduled', 'waiting', 'admitted', 'in_progress'];
const PAUSED = 'paused';

/** What Home knows about the member; undefined parts couldn't be loaded. */
export type HomeData = {
  bookings?: BookingList;
  enrolment?: Enrolment | null;
  certificates?: readonly Certificate[];
  courses?: MyCourses;
  /** They've submitted the free assessment, so it's no longer where to start. */
  hasAssessment?: boolean;
};

export type HomeView =
  | { kind: 'visit-soon'; booking: MemberBooking }
  | { kind: 'live-class'; session: ClassSession }
  | { kind: 'next-visit'; booking: MemberBooking }
  | { kind: 'program-complete'; certificate: Certificate }
  /** In the program or a course, with nothing more pressing. */
  | { kind: 'course' }
  /** Has been here before (or taken the assessment), with nothing booked or in progress. */
  | { kind: 'returning' }
  | { kind: 'new' };

/** The next confirmed consultation that isn't over. */
/** Home's "How was your visit?": the latest visit that has taken place and isn't rated yet. */
export function visitToRate({ bookings }: HomeData) {
  return bookings?.past.find((booking) => booking.canReview && !booking.review);
}

export function nextBooking({ bookings }: HomeData, now: Date) {
  return bookings?.upcoming.find(
    (booking) => booking.status === CONFIRMED && Date.parse(booking.endsAt) > now.getTime(),
  );
}

/** Worked out from the opening time too, so it opens on a page that's been left open. */
function isWaitingRoomOpen({ visit, endsAt }: MemberBooking, now: Date) {
  if (!visit || !JOINABLE_STATES.includes(visit.state)) return false;
  const isOpenNow =
    Date.parse(visit.checkInFrom) <= now.getTime() && Date.parse(endsAt) > now.getTime();
  return visit.canCheckIn || isOpenNow;
}

/** This week's live class, if it's today and not over. A paused place can't join. */
function classToday(enrolment: Enrolment | null | undefined, now: Date, timeZone?: string) {
  const session = enrolment?.thisWeek?.session;
  if (!session || session.cancelled || enrolment.status === PAUSED) return undefined;
  const isToday = daysUntil(session.startsAt, now, timeZone) === 0;
  return isToday && Date.parse(session.endsAt) > now.getTime() ? session : undefined;
}

export function isPaused(enrolment: Enrolment | null | undefined) {
  return enrolment?.status === PAUSED;
}

export function hasCourse({ enrolment, courses }: HomeData) {
  return Boolean(enrolment || courses?.continue || courses?.inProgress.length);
}

/** They've booked a consultation before, whatever came of it. */
export function hasBooked({ bookings }: HomeData) {
  return Boolean(bookings?.past.length || bookings?.upcoming.length);
}

/** Which version of Home to show: the most pressing thing first (D·01 to D·04, then D·00). */
export function pickHomeView(data: HomeData, now: Date, timeZone?: string): HomeView {
  const booking = nextBooking(data, now);
  if (booking && isWaitingRoomOpen(booking, now)) return { kind: 'visit-soon', booking };

  const session = classToday(data.enrolment, now, timeZone);
  if (session) return { kind: 'live-class', session };

  if (booking) return { kind: 'next-visit', booking };

  const certificate = data.certificates?.find(
    ({ kind, completedAt }) =>
      kind === PROGRAM_CERTIFICATE &&
      now.getTime() - Date.parse(completedAt) <= CELEBRATE_DAYS * DAY_MS,
  );
  if (certificate) return { kind: 'program-complete', certificate };

  if (hasCourse(data)) return { kind: 'course' };

  const hasHistory =
    Boolean(data.hasAssessment) ||
    hasBooked(data) ||
    Boolean(data.certificates?.length) ||
    Boolean(data.courses?.completed.length || data.courses?.notStarted.length);
  return { kind: hasHistory ? 'returning' : 'new' };
}
