import {
  formatBillingDate,
  formatChargedAt,
  formatMethod,
  formatMethodLong,
} from './billing-format';

const VISA = { brand: 'Visa', last4: '4242' };

describe('billing formatters', () => {
  it("dates a charge in the member's time zone", () => {
    expect(formatBillingDate('2026-12-17T15:00:00.000Z', 'America/New_York')).toBe('17 Dec 2026');
    // 02:00 UTC on 2 Dec is still 1 Dec in New York.
    expect(formatBillingDate('2026-12-02T02:00:00.000Z', 'America/New_York')).toBe('1 Dec 2026');
  });

  it('writes the full time with the zone, or without one when it is unknown', () => {
    expect(formatChargedAt('2026-12-01T14:41:00.000Z', 'America/New_York')).toBe(
      'Tue 1 Dec 2026, 9:41 AM ET',
    );
    expect(formatChargedAt('2026-12-01T14:41:00.000Z', null)).toMatch(/^\w{3} \d+ Dec 2026, /);
  });

  it('names the payment method short and long', () => {
    expect(formatMethod(VISA)).toBe('Visa •4242');
    expect(formatMethodLong(VISA)).toBe('Visa ending 4242');
  });
});
