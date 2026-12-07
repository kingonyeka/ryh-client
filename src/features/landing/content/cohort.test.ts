import { getNextCohort } from './cohort';

const on = (isoDate: string) => getNextCohort(new Date(`${isoDate}T12:00:00Z`)).startDate;

describe('getNextCohort', () => {
  it('offers the next quarter’s cohort, starting on its second Monday', () => {
    expect(on('2026-12-07')).toBe('2027-01-11');
    expect(on('2027-02-15')).toBe('2027-04-12');
    expect(on('2027-05-31')).toBe('2027-07-12');
    expect(on('2027-08-01')).toBe('2027-10-11');
  });

  it('moves on to the next one as soon as a cohort’s month arrives', () => {
    expect(on('2027-01-01')).toBe('2027-04-12');
    expect(on('2027-04-01')).toBe('2027-07-12');
    expect(on('2027-10-01')).toBe('2028-01-10');
  });

  it('keeps the same terms for every cohort', () => {
    expect(getNextCohort(new Date('2027-03-01T00:00:00Z'))).toMatchObject({
      capacity: 12,
      priceCents: 149_700,
      instalments: 3,
      instalmentCents: 54_900,
      currency: 'USD',
    });
  });
});
