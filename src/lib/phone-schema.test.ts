import { hasPhoneLength, phoneSchema } from './phone-schema';

describe('phoneSchema', () => {
  it('takes a number with its country code, spaces and brackets included', () => {
    expect(phoneSchema.parse(' +1 (555) 014-2290 ')).toBe('+1 (555) 014-2290');
  });

  it.each([
    ['', 'Enter your mobile number.'],
    ['555 014 2290', 'Start with + and your country code, e.g. +1 555 014 2290.'],
    ['+1 555', 'Enter a valid mobile number, including the country code.'],
    ['+1 555 014 2290 1234 5678', 'Enter a valid mobile number, including the country code.'],
  ])('refuses %p', (value, message) => {
    const result = phoneSchema.safeParse(value);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it('counts digits only', () => {
    expect(hasPhoneLength('+1 (555) 014-2')).toBe(true);
    expect(hasPhoneLength('+1 (55)')).toBe(false);
  });
});
