import { formatShortStartDate, formatStartDate } from './format';

describe('cohort dates', () => {
  it('shows a start day as the calendar day, whatever the zone', () => {
    expect(formatStartDate('2027-01-11')).toBe('Mon, Jan 11, 2027');
    expect(formatShortStartDate('2027-01-11')).toBe('Mon, Jan 11');
  });
});
