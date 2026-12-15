// Test-only cohorts and coaching answers, shaped like the coaching API.
import type { CoachingMe, Cohort, Hold, Screening, ScreeningAnswer } from './schemas';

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
