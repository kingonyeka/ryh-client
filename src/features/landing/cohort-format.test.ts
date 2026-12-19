import {
  cohortInstalmentsText,
  cohortPriceText,
  formatCohortDate,
  formatCohortMonth,
  formatCohortStartLong,
  formatCapacity,
} from './cohort-format';
import { getNextCohort } from './content/cohort';

const NEXT_COHORT = getNextCohort(new Date('2026-12-07T12:00:00Z'));

describe('cohort formatting', () => {
  it('shows the start day the same way in every time zone', () => {
    expect(formatCohortDate('2027-01-11')).toBe('Mon, 11 January');
    expect(formatCohortDate('2027-03-01')).toBe('Mon, 1 March');
  });

  it('shows the full price and the instalments', () => {
    expect(cohortPriceText(NEXT_COHORT)).toBe('{program} or 3 × {programInstalment}');
  });

  it('shows how many places a cohort has', () => {
    expect(formatCapacity(NEXT_COHORT)).toBe('12 places per cohort');
  });

  it('writes the start the way the coaching page does', () => {
    expect(formatCohortStartLong(NEXT_COHORT)).toBe('Monday, January 11');
    expect(formatCohortMonth(NEXT_COHORT)).toBe('January');
  });

  it('writes the monthly plan on its own', () => {
    expect(cohortInstalmentsText(NEXT_COHORT)).toBe('3 monthly payments of {programInstalment}');
  });
});
