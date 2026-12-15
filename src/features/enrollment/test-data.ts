// Test-only cohorts and coaching answers, shaped like the coaching API.
import type { ProgramDates } from './api';
import type { CoachingMe, Cohort, Enrolment, Hold, Screening, ScreeningAnswer } from './schemas';

export function makeCohort(overrides: Partial<Cohort> = {}): Cohort {
  return {
    id: 'co1',
    name: 'January 2027',
    startsOn: '2027-01-11',
    timeZone: 'America/New_York',
    schedule: 'Tuesdays · 7:00 PM ET',
    classCount: 12,
    welcomeCallAt: '2027-01-06T00:00:00.000Z',
    capacity: 15,
    placesLeft: 4,
    signupsOpen: true,
    signupsOpenAt: null,
    ...overrides,
  };
}

export const TEST_COHORTS: Cohort[] = [
  makeCohort(),
  makeCohort({
    id: 'co2',
    name: 'February 2027',
    startsOn: '2027-02-08',
    schedule: 'Wednesdays · 12:00 PM ET',
    placesLeft: 9,
  }),
  makeCohort({ id: 'co3', name: 'March 2027', startsOn: '2027-03-08', placesLeft: 0 }),
];

export const TEST_HOLD: Hold = {
  holdId: 'hold-1',
  cohortId: 'co1',
  expiresAt: '2099-01-01T00:00:00.000Z',
  checkout: {
    productSlug: '12-week-reset',
    metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
  },
};

export function makeMe(overrides: Partial<CoachingMe> = {}): CoachingMe {
  return {
    enrolments: [],
    currentEnrolmentId: null,
    hold: {
      holdId: 'hold-1',
      cohortId: 'co1',
      expiresAt: new Date(Date.now() + 14 * 60_000).toISOString(),
    },
    onWaitlist: false,
    ...overrides,
  };
}

/** GET /coaching/screening's questions, as the coaching service asks them. */
export const TEST_SCREENING_QUESTIONS: Screening['questions'] = [
  { key: 'pregnantOrBreastfeeding', text: 'Are you pregnant or breastfeeding?' },
  { key: 'under18', text: 'Are you under 18?' },
  { key: 'eatingDisorder', text: 'Have you ever had an eating disorder?' },
  { key: 'recentSurgery', text: 'Have you had surgery in the last 3 months?' },
];

/** A safety-check answer: a pass from today by default. */
export function makeScreeningAnswer(overrides: Partial<ScreeningAnswer> = {}): ScreeningAnswer {
  const answeredAt = new Date();
  return {
    id: 'scr-1',
    eligible: true,
    reasons: [],
    answeredAt: answeredAt.toISOString(),
    validUntil: new Date(answeredAt.getTime() + 90 * 86_400_000).toISOString(),
    ...overrides,
  };
}

export function makeScreening(latest: ScreeningAnswer | null = makeScreeningAnswer()): Screening {
  return { questions: TEST_SCREENING_QUESTIONS, latest };
}

/** Week 6 of 12 (Tuesday classes): one of four lessons watched, the quiz not open yet. */
export function makeEnrolment(overrides: Partial<Enrolment> = {}): Enrolment {
  return {
    id: 'enr-1',
    status: 'active',
    program: { title: '12-Week Metabolic Reset', weeks: 12 },
    cohort: { name: 'Fall 2026', startsOn: '2026-10-20', members: 12 },
    progress: { week: 6, of: 12, percent: 48, started: true, startsInDays: null },
    thisWeek: {
      week: 6,
      title: 'Movement that fits your life',
      session: {
        id: 'ses-6',
        week: 6,
        title: 'Movement that fits your life',
        startsAt: '2026-11-25T00:00:00.000Z',
        endsAt: '2026-11-25T01:00:00.000Z',
        joinOpensAt: '2026-11-24T23:50:00.000Z',
        cancelled: false,
      },
      todo: [
        { kind: 'lessons', title: 'Watch the Week 6 lessons', detail: '4 lessons', done: false },
        {
          kind: 'live',
          title: 'Live class with Dr. Dieter',
          at: '2026-11-25T00:00:00.000Z',
          done: false,
        },
        {
          kind: 'assignment',
          title: 'Assignment: Movement log',
          at: '2026-11-30T04:59:00.000Z',
          done: true,
        },
        {
          kind: 'quiz',
          title: 'Quiz: Week 6 check-in',
          at: '2026-11-28T04:59:00.000Z',
          done: false,
        },
      ],
      done: 1,
    },
    weeks: [
      {
        week: 6,
        title: 'Movement that fits your life',
        quiz: { title: 'Week 6 check-in', status: 'opens_with_week' },
        lessons: [
          {
            title: 'Why movement matters more than exercise',
            minutes: 6,
            videoId: 'v1',
            watched: true,
          },
          { title: 'The 10-minute walk after meals', minutes: 8, videoId: 'v2', watched: false },
          { title: 'Strength basics at home', minutes: 4, videoId: null, watched: false },
          { title: 'Building your movement routine', minutes: 7, videoId: 'v4', watched: false },
        ],
        contentOpen: true,
      },
    ],
    members: [
      { initials: 'AO', name: 'Ada O.', you: false },
      { initials: 'KM', name: 'Kim M.', you: false },
      { initials: 'JS', name: 'Jon S.', you: false },
      { initials: 'RB', name: 'Rae B.', you: false },
      { initials: 'JT', name: 'Jane T.', you: true },
    ],
    ...overrides,
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/**
 * Three weeks of the program around `classAt`, week 3's live class: the welcome call three weeks
 * before, a quiz three days after each class and an assignment two days after that.
 */
export function makeProgramDates(classAt: string): ProgramDates {
  const at = (days: number) => new Date(Date.parse(classAt) + days * DAY_MS).toISOString();
  const titles = ['Welcome call', 'How metabolism works', 'Blood sugar', 'Meal timing & cravings'];
  return {
    sessions: titles.map((title, week) => {
      const startsAt = at((week - 3) * 7);
      return {
        id: `ses-${week}`,
        week,
        title,
        startsAt,
        endsAt: new Date(Date.parse(startsAt) + HOUR_MS).toISOString(),
        joinOpensAt: new Date(Date.parse(startsAt) - HOUR_MS / 6).toISOString(),
        cancelled: false,
      };
    }),
    assignments: [1, 2, 3].map((week) => ({
      week,
      title: week === 3 ? 'Meal timing log' : `Week ${week} log`,
      dueAt: at((week - 3) * 7 + 5),
      state: week === 3 ? 'open' : 'submitted',
    })),
    quizzes: [1, 2, 3].map((week) => ({
      week,
      title: `Week ${week} check-in`,
      questionCount: 5,
      closesAt: at((week - 3) * 7 + 3),
      state: week === 3 ? 'open' : 'passed',
    })),
  };
}
