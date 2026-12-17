import { buyerCountry, countryFromTimeZone, currencyOf } from './country';

describe('countryFromTimeZone', () => {
  it('finds the Paystack countries from their time zones', () => {
    expect(countryFromTimeZone('Africa/Lagos')).toBe('NG');
    expect(countryFromTimeZone('Africa/Accra')).toBe('GH');
    expect(countryFromTimeZone('Africa/Nairobi')).toBe('KE');
    expect(countryFromTimeZone('Africa/Johannesburg')).toBe('ZA');
  });

  it('pays in USD from anywhere else, or with no zone', () => {
    expect(countryFromTimeZone('America/New_York')).toBe('US');
    expect(countryFromTimeZone('Europe/London')).toBe('US');
    expect(countryFromTimeZone(null)).toBe('US');
  });
});

describe('buyerCountry', () => {
  const address = { country: 'NG' };

  it("goes by the member's address first, then their time zone, then the browser's", () => {
    expect(buyerCountry({ address, timeZone: 'America/New_York' }, 'Europe/London')).toBe('NG');
    expect(buyerCountry({ address: null, timeZone: 'Africa/Lagos' }, 'Europe/London')).toBe('NG');
    expect(buyerCountry({ timeZone: null }, 'Africa/Accra')).toBe('GH');
    expect(buyerCountry(null, 'Africa/Lagos')).toBe('NG');
    expect(buyerCountry(undefined)).toBe('US');
  });
});

describe('currencyOf', () => {
  it('is the local currency where checkout has one, dollars elsewhere', () => {
    expect(currencyOf('NG')).toBe('NGN');
    expect(currencyOf('KE')).toBe('KES');
    expect(currencyOf('GB')).toBe('USD');
  });
});
