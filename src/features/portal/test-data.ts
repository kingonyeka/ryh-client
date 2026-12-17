// Test-only answers for everything Home reads, one set per version of the page. Shared by the unit
// tests and the e2e mock; each part comes from the feature that owns its schema.
import { makeProfile } from '@/features/assessment/test-data';
import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { makeMemberBooking } from '@/features/consultations/test-data';
import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { COURSES_IN_PROGRESS, makeCertificate, NO_COURSES } from '@/features/learning/test-data';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** GET paths (without /v1) → answers. A path left out is answered `404`. */
export type HomeAnswers = Record<string, unknown>;

const ENROLMENT = makeEnrolment();

export const NEW_MEMBER: HomeAnswers = {
  '/bookings': { upcoming: [], past: [] },
  '/coaching/me': makeMe({ hold: null }),
  '/certificates': { certificates: [] },
  '/courses/mine': NO_COURSES,
  '/credits': { credits: [] },
  '/messages': { conversations: [], unread: 0, canMessage: false },
  '/orders?limit=50': { orders: [], total: 0 },
  '/products': { products: TEST_PRODUCTS },
  '/coaching/program': {
    program: { title: '12-Week Metabolic Reset', maxPeople: 15 },
    nextCohort: null,
  },
};

/** Someone who has been around: an assessment, a paid consultation and a new message. */
const WITH_RECORDS: HomeAnswers = {
  ...NEW_MEMBER,
  '/assessments/latest': {
    assessment: { id: 'asm-1', submittedAt: '2026-11-22T12:00:00.000Z' },
    profile: makeProfile(),
  },
  '/orders?limit=50': {
    orders: [
      {
        id: 'order-fit',
        reference: 'ORD-F1TC0NSU',
        status: 'paid',
        currency: 'USD',
        installmentCount: null,
        lines: [{ name: 'Fit Consultation' }],
        payments: [
          {
            id: 'pay-fit',
            installmentNumber: null,
            amount: 14_900,
            receiptNumber: 'RYH-2026-000031',
            paidAt: '2026-11-22T15:00:00.000Z',
          },
        ],
      },
    ],
    total: 1,
  },
  '/messages': {
    conversations: [
      {
        id: 'msg-1',
        topic: 'consultation',
        subject: null,
        lastMessageAt: '2026-11-23T09:00:00.000Z',
        lastMessagePreview: "Dr. Dieter's team replied about your meal plan",
        lastMessageFrom: 'staff',
        unread: 1,
      },
    ],
    unread: 1,
    canMessage: true,
  },
  '/credits': {
    credits: [
      {
        id: 'cr-1',
        currency: 'USD',
        remaining: 14_900,
        appliesTo: [{ slug: '12-week-reset', name: '12-Week Metabolic Reset' }],
        expiresAt: '2027-02-20T12:00:00.000Z',
      },
    ],
  },
};

function enrolled(enrolment = ENROLMENT): HomeAnswers {
  return {
    '/coaching/me': makeMe({
      hold: null,
      currentEnrolmentId: enrolment.id,
      enrolments: [
        {
          id: enrolment.id,
          status: enrolment.status,
          state: enrolment.progress.started ? 'running' : 'upcoming',
          cohort: { id: 'co1', name: enrolment.cohort.name, startsOn: enrolment.cohort.startsOn },
        },
      ],
    }),
    [`/coaching/enrolments/${enrolment.id}`]: enrolment,
    '/courses/mine': COURSES_IN_PROGRESS,
  };
}

const bookedAt = (now: Date, ms: number) => ({
  '/bookings': {
    upcoming: [makeMemberBooking({ startsAt: new Date(now.getTime() + ms).toISOString() })],
    past: [],
  },
});

/** D·03: a consultation in 3 days, 14 hours and 22 minutes; no course. */
export function nextVisitAnswers(now: Date): HomeAnswers {
  return { ...WITH_RECORDS, ...bookedAt(now, 3 * DAY_MS + 14 * HOUR_MS + 22 * MINUTE_MS) };
}

/** D·01: the waiting room is open, 8 minutes before the call, and week 6 of the program. */
export function visitSoonAnswers(now: Date): HomeAnswers {
  return { ...WITH_RECORDS, ...enrolled(), ...bookedAt(now, 8 * MINUTE_MS) };
}

/** D·01b: this week's live class starts in 2 hours and 14 minutes. */
export function liveClassAnswers(now: Date): HomeAnswers {
  const startsAt = now.getTime() + 2 * HOUR_MS + 14 * MINUTE_MS;
  const thisWeek = ENROLMENT.thisWeek;
  const session = {
    id: 'ses-6',
    week: 6,
    title: 'Movement that fits your life',
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(startsAt + HOUR_MS).toISOString(),
    joinOpensAt: new Date(startsAt - 10 * MINUTE_MS).toISOString(),
    cancelled: false,
  };
  return {
    ...WITH_RECORDS,
    ...enrolled({ ...ENROLMENT, thisWeek: thisWeek && { ...thisWeek, session } }),
  };
}

/** D·02: week 6 of the program, the class not today and no consultation booked. */
export const COURSE_ONLY: HomeAnswers = {
  ...WITH_RECORDS,
  ...enrolled({
    ...ENROLMENT,
    thisWeek: ENROLMENT.thisWeek && { ...ENROLMENT.thisWeek, session: null },
  }),
  '/consultations/availability': {
    timeZone: 'America/New_York',
    zoneLabel: 'ET',
    from: '2026-11-23',
    to: '2026-11-29',
    nextAvailable: '2026-11-26T15:30:00.000Z',
    days: [],
  },
};

/** D·04: the program's certificate came yesterday. */
export function programCompleteAnswers(now: Date): HomeAnswers {
  return {
    ...WITH_RECORDS,
    '/certificates': {
      certificates: [
        makeCertificate({ completedAt: new Date(now.getTime() - DAY_MS).toISOString() }),
      ],
    },
  };
}

/** Not designed: one past consultation, nothing booked or in progress. */
export function returningAnswers(now: Date): HomeAnswers {
  const past = makeMemberBooking({ startsAt: new Date(now.getTime() - 9 * DAY_MS).toISOString() });
  return { ...WITH_RECORDS, '/bookings': { upcoming: [], past: [past] } };
}

/** Not designed: a missed instalment has paused the place. */
export const PAUSED_PLACE: HomeAnswers = {
  ...WITH_RECORDS,
  ...enrolled({ ...ENROLMENT, status: 'paused' }),
};
