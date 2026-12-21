import { buyerCountry, CHECKOUT_CURRENCY } from './country';

describe('buyerCountry', () => {
  it("is the member's address, else the US (time zones no longer change the price)", () => {
    expect(buyerCountry({ address: { country: 'NG' } })).toBe('NG');
    expect(buyerCountry({ address: null })).toBe('US');
    expect(buyerCountry(null)).toBe('US');
    expect(buyerCountry(undefined)).toBe('US');
  });
});

describe('CHECKOUT_CURRENCY', () => {
  it('is US dollars, for everyone (user: Stripe only)', () => {
    expect(CHECKOUT_CURRENCY).toBe('USD');
  });
});
