import { joinCohortLabel, nextOpenCohort, placesLeftLabel } from './cohorts';
import { makeCohort } from './test-data';

describe('nextOpenCohort', () => {
  it('picks the earliest cohort that takes sign-ups and has a place', () => {
    const cohorts = [
      makeCohort({ id: 'march', startsOn: '2027-03-08' }),
      makeCohort({ id: 'full', startsOn: '2027-01-11', placesLeft: 0 }),
      makeCohort({ id: 'closed', startsOn: '2027-01-25', signupsOpen: false }),
      makeCohort({ id: 'february', startsOn: '2027-02-08' }),
    ];
    expect(nextOpenCohort(cohorts)?.id).toBe('february');
    expect(cohorts[0]?.id).toBe('march');
  });

  it('has none while loading or when nothing is open', () => {
    expect(nextOpenCohort(undefined)).toBeUndefined();
    expect(nextOpenCohort([makeCohort({ placesLeft: 0 })])).toBeUndefined();
  });
});

describe('labels', () => {
  it('names the cohort by its month, or "the next" until it loads', () => {
    expect(joinCohortLabel(makeCohort({ startsOn: '2027-02-01' }))).toBe(
      'Join the February cohort',
    );
    expect(joinCohortLabel(undefined)).toBe('Join the next cohort');
  });

  it('counts places left', () => {
    expect(placesLeftLabel(makeCohort({ placesLeft: 1 }))).toBe('1 place left');
    expect(placesLeftLabel(makeCohort({ placesLeft: 4 }))).toBe('4 places left');
  });
});
