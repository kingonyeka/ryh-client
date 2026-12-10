import { countryFromTimeZone } from './country';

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
