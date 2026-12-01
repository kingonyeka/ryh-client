import { z } from 'zod';

import { codeSchema, detailsSchema, passwordSchema } from './schemas';

describe('passwordSchema', () => {
  it('accepts a password that meets the rules and matches its confirmation', () => {
    expect(
      passwordSchema.safeParse({ password: 'Password12', confirmPassword: 'Password12' }).success,
    ).toBe(true);
  });

  it('rejects a password that misses a rule', () => {
    const result = passwordSchema.safeParse({ password: 'password', confirmPassword: 'password' });

    expect(result.success).toBe(false);
  });

  it('rejects a password over 128 characters', () => {
    const password = `Aa1${'a'.repeat(126)}`;
    const result = passwordSchema.safeParse({ password, confirmPassword: password });

    expect(result.success ? {} : z.flattenError(result.error).fieldErrors).toEqual({
      password: ['Use 128 characters or fewer.'],
    });
  });

  it('reports a mismatch on the confirmation field', () => {
    const result = passwordSchema.safeParse({
      password: 'Password12',
      confirmPassword: 'Password13',
    });

    expect(result.success ? {} : z.flattenError(result.error).fieldErrors).toEqual({
      confirmPassword: ["Passwords don't match."],
    });
  });
});

describe('codeSchema', () => {
  it.each(['482916', '000000'])('accepts %s', (code) => {
    expect(codeSchema.safeParse(code).success).toBe(true);
  });

  it.each(['48291', '4829167', '48291a', ''])('rejects %p', (code) => {
    expect(codeSchema.safeParse(code).success).toBe(false);
  });
});

const VALID_DETAILS = {
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '+1 (555) 014-2290',
};

function errorsFor(input: Record<string, string>) {
  const result = detailsSchema.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe('detailsSchema', () => {
  it('accepts valid details and trims whitespace', () => {
    const result = detailsSchema.safeParse({ ...VALID_DETAILS, fullName: '  Jane Test  ' });

    expect(result.success && result.data.fullName).toBe('Jane Test');
  });

  it('requires every field', () => {
    expect(errorsFor({ fullName: ' ', email: '', phone: '' })).toEqual({
      fullName: ['Enter your full name.'],
      email: ['Enter your email address.'],
      phone: ['Enter your mobile number.'],
    });
  });

  it('rejects a malformed email', () => {
    expect(errorsFor({ ...VALID_DETAILS, email: 'test@' }).email).toEqual([
      'Enter a valid email address, like name@example.com.',
    ]);
  });

  it('needs a name of 2 to 100 characters', () => {
    expect(errorsFor({ ...VALID_DETAILS, fullName: 'J' }).fullName).toEqual([
      'Enter at least 2 characters.',
    ]);
    expect(errorsFor({ ...VALID_DETAILS, fullName: 'J'.repeat(101) }).fullName).toEqual([
      'Use 100 characters or fewer.',
    ]);
  });

  it('rejects an email over 254 characters', () => {
    const email = `${'a'.repeat(250)}@example.com`;

    expect(errorsFor({ ...VALID_DETAILS, email }).email).toEqual(['Use 254 characters or fewer.']);
  });

  it.each(['555 014 2290', '555-CALL-NOW', '+1 555 CALL'])(
    'asks for + and the country code in %p',
    (phone) => {
      expect(errorsFor({ ...VALID_DETAILS, phone }).phone).toEqual([
        'Start with + and your country code, e.g. +1 555 014 2290.',
      ]);
    },
  );

  it.each(['+1234567', '+1234567890123456'])(
    'rejects %s (fewer than 8 or more than 15 digits)',
    (phone) => {
      expect(errorsFor({ ...VALID_DETAILS, phone }).phone).toEqual([
        'Enter a valid mobile number, including the country code.',
      ]);
    },
  );

  it('accepts 8 to 15 digits with spaces, brackets and dashes', () => {
    expect(errorsFor({ ...VALID_DETAILS, phone: '+12345678' })).toEqual({});
    expect(errorsFor({ ...VALID_DETAILS, phone: '+44 (20) 7946-0958' })).toEqual({});
  });
});
