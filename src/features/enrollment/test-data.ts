// Test-only cohorts and coaching answers, shaped like the coaching API.
import type { CoachingMe, Cohort, Hold } from './schemas';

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
