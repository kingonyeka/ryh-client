import { formatMoney } from './format-money';

describe('formatMoney', () => {
  it.each([
    [134_800, '$1,348.00'],
    [0, '$0.00'],
    [-14_900, '-$149.00'],
    [14_950, '$149.50'],
  ])('formats %i cents as %s', (cents, expected) => {
    expect(formatMoney(cents, 'USD')).toBe(expected);
  });

  it.each([
    [14_900, '$149'],
    [9_700, '$97'],
    [14_950, '$149.50'],
  ])('can drop ".00" from whole amounts: %i cents as %s', (cents, expected) => {
    expect(formatMoney(cents, 'USD', { isTrimmingWholeAmounts: true })).toBe(expected);
  });

  it('formats naira with its symbol', () => {
    expect(formatMoney(5_000_000, 'NGN', { isTrimmingWholeAmounts: true })).toBe('₦50,000');
  });
});
