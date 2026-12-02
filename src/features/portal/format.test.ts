import { formatPrice, formatToday } from './format';

describe('formatToday', () => {
  it('writes the weekday, day and month as D·00 does', () => {
    expect(formatToday(new Date('2026-11-28T09:00:00Z'), { timeZone: 'UTC' })).toBe(
      'Saturday, 28 November',
    );
  });

  it("uses the member's time zone for the day", () => {
    // 11pm UTC on the 28th is already the 29th in Lagos (UTC+1).
    expect(formatToday(new Date('2026-11-28T23:30:00Z'), { timeZone: 'Africa/Lagos' })).toBe(
      'Sunday, 29 November',
    );
  });
});

describe('formatPrice', () => {
  it.each([
    [14_900, 'USD', '$149'],
    [9_700, 'USD', '$97'],
    [14_950, 'USD', '$149.50'],
  ])('formats %i cents in %s as %s', (cents, currency, expected) => {
    expect(formatPrice(cents, currency)).toBe(expected);
  });

  it('formats naira too', () => {
    // Intl puts a non-breaking space between the code and the amount.
    expect(formatPrice(5_000_000, 'NGN')).toMatch(/^NGN\s50,000$/);
  });
});
