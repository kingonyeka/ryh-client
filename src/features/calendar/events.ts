import { consultationHref, type BookingList } from '@/features/consultations';
import type { ProgramDates } from '@/features/enrollment';
import { classHref } from '@/features/learning';

/** What a date is for; each has its own colour (MT·04's legend). */
export type EventKind = 'class' | 'assignment' | 'quiz' | 'consultation' | 'welcome';

export type CalendarEvent = {
  id: string;
  kind: EventKind;
  /** When it starts, or (assignment, quiz) the deadline. ISO 8601. */
  startsAt: string;
  /** Missing for a deadline. */
  endsAt?: string;
  /** "Live class · Week 3: Meal timing & cravings" */
  title: string;
  /** For the month grid: "W3 live class" */
  shortTitle: string;
  detail: string;
  /** Classes only: when "Join" opens, and the lobby. */
  joinOpensAt?: string;
  joinHref?: string;
  href?: string;
};

const CANCELLED = 'cancelled';
const WELCOME_WEEK = 0;
const PROGRAM_NAME = '12-Week Metabolic Reset';

const ASSIGNMENT_STATES: Record<string, string> = {
  draft: 'Draft saved',
  submitted: 'Sent',
  reviewed: 'Reviewed',
};
const QUIZ_STATES: Record<string, string> = {
  in_progress: 'Started',
  passed: 'Passed',
  not_passed: 'Not passed yet',
};

function consultationEvents(bookings: BookingList | undefined): CalendarEvent[] {
  return [...(bookings?.upcoming ?? []), ...(bookings?.past ?? [])]
    .filter((booking) => booking.status !== CANCELLED)
    .map((booking) => ({
      id: `consultation-${booking.id}`,
      kind: 'consultation',
      startsAt: booking.startsAt,
      endsAt: booking.endsAt,
      title: booking.visitType.name,
      shortTitle: booking.visitType.shortName,
      detail: `Video call with ${booking.clinician.name} · ${booking.visitType.minutes} min`,
      href: consultationHref(booking.id),
    }));
}

function programEvents(dates: ProgramDates | undefined): CalendarEvent[] {
  if (!dates) return [];
  const classes = dates.sessions
    .filter((session) => !session.cancelled)
    .map((session): CalendarEvent => {
      const isWelcome = session.week === WELCOME_WEEK;
      return {
        id: `class-${session.id}`,
        kind: isWelcome ? 'welcome' : 'class',
        startsAt: session.startsAt,
        endsAt: session.endsAt,
        title: isWelcome ? 'Welcome call' : `Live class · Week ${session.week}: ${session.title}`,
        shortTitle: isWelcome ? 'Welcome call' : `W${session.week} live class`,
        detail: `${PROGRAM_NAME} · with Dr. Dieter`,
        joinOpensAt: session.joinOpensAt,
        joinHref: classHref(session.id),
      };
    });
  const assignments = dates.assignments.flatMap(({ week, title, dueAt, state }): CalendarEvent[] =>
    dueAt
      ? [
          {
            id: `assignment-${week}`,
            kind: 'assignment',
            startsAt: dueAt,
            title: `Assignment due · ${title}`,
            shortTitle: `W${week} assignment`,
            detail: ASSIGNMENT_STATES[state] ?? 'Not started',
          },
        ]
      : [],
  );
  const quizzes = dates.quizzes.flatMap(
    ({ week, title, questionCount, closesAt, state }): CalendarEvent[] =>
      closesAt
        ? [
            {
              id: `quiz-${week}`,
              kind: 'quiz',
              startsAt: closesAt,
              title: `Quiz closes · ${title}`,
              shortTitle: `W${week} quiz closes`,
              detail: [`${questionCount} questions`, QUIZ_STATES[state]]
                .filter(Boolean)
                .join(' · '),
            },
          ]
        : [],
  );
  return [...classes, ...assignments, ...quizzes];
}

/** Everything with a date, soonest first. A part that didn't load is simply missing. */
export function calendarEvents(
  bookings: BookingList | undefined,
  dates: ProgramDates | undefined,
): CalendarEvent[] {
  return [...consultationEvents(bookings), ...programEvents(dates)].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  );
}

/** Over: past its end, or past the deadline. */
export const isOver = (event: CalendarEvent, now: Date) =>
  Date.parse(event.endsAt ?? event.startsAt) <= now.getTime();
