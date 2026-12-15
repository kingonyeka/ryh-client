// Test-only answers for the consultations and calendar pages, one set per kind of member. Shared
// by the e2e mock and the screenshots; each part follows references/api-reference.md.
import { makeEnrolment, makeMe, makeProgramDates } from '@/features/enrollment/test-data';
import { makeReport, makeReportSummary } from '@/features/reports/test-data';

import { makeIntake, makeMemberBooking } from './test-data';

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
export const PAST_ID = 'bk-past';
export const NEXT_ID = 'bk-next';

const STRATEGY = {
  key: 'strategy',
  name: 'Weight & Metabolic Strategy Consultation',
  shortName: 'Strategy Consultation',
  minutes: 75,
};

/** Two booked, one done with its report, one cancelled; week 3 of the program, class today. */
export function consultationAnswers(now: Date): Record<string, unknown> {
  const at = (ms: number) => new Date(now.getTime() + ms).toISOString();
  const next = makeMemberBooking({ id: NEXT_ID, startsAt: at(9 * DAY_MS + 30 * MINUTE_MS) });
  const later = makeMemberBooking({
    id: 'bk-later',
    startsAt: at(37 * DAY_MS),
    visitType: STRATEGY,
    orderId: null,
  });
  const past = makeMemberBooking({
    id: PAST_ID,
    startsAt: at(-12 * DAY_MS),
    visit: { state: 'completed', canReschedule: false, canCancel: false },
  });
  const cancelled = makeMemberBooking({
    id: 'bk-cancelled',
    startsAt: at(-30 * DAY_MS),
    status: 'cancelled',
    visit: null,
  });
  const published = { visitDate: past.startsAt, publishedAt: at(-11 * DAY_MS) };
  const enrolment = makeEnrolment();
  const dates = makeProgramDates(at(2 * 60 * MINUTE_MS));

  return {
    '/bookings': { upcoming: [next, later], past: [past, cancelled] },
    [`/bookings/${NEXT_ID}`]: next,
    '/bookings/bk-later': later,
    [`/bookings/${PAST_ID}`]: past,
    '/bookings/bk-cancelled': cancelled,
    [`/bookings/${NEXT_ID}/intake`]: makeIntake(),
    '/bookings/bk-later/intake': makeIntake({ questions: [] }),
    '/reports': { reports: [makeReportSummary(published)] },
    '/reports/rep-1': makeReport(published),
    '/coaching/me': makeMe({
      hold: null,
      currentEnrolmentId: enrolment.id,
      enrolments: [
        {
          id: enrolment.id,
          status: 'active',
          state: 'running',
          cohort: { id: 'co1', name: enrolment.cohort.name, startsOn: enrolment.cohort.startsOn },
        },
      ],
    }),
    [`/coaching/enrolments/${enrolment.id}`]: enrolment,
    [`/coaching/enrolments/${enrolment.id}/schedule`]: { sessions: dates.sessions },
    [`/coaching/enrolments/${enrolment.id}/assignments`]: { assignments: dates.assignments },
    [`/coaching/enrolments/${enrolment.id}/quizzes`]: { quizzes: dates.quizzes },
  };
}
