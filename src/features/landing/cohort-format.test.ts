import { formatCohortDate, formatCohortPrice, formatPlacesTaken } from './cohort-format';
import { NEXT_COHORT } from './content/cohort';

describe('cohort formatting', () => {
  it('shows the start day the same way in every time zone', () => {
    expect(formatCohortDate('2027-01-11')).toBe('Mon, 11 January');
    expect(formatCohortDate('2027-03-01')).toBe('Mon, 1 March');
  });

  it('shows the full price and the instalments', () => {
    expect(formatCohortPrice(NEXT_COHORT)).toBe('$1,497 or 3 × $549');
  });

  it('shows how many places are taken', () => {
    expect(formatPlacesTaken(NEXT_COHORT)).toBe('8 of 12 places taken');
  });
});
