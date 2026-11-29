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

  it('rejects letters in the phone number', () => {
    expect(errorsFor({ ...VALID_DETAILS, phone: '555-CALL-NOW' }).phone).toEqual([
      'Use only numbers, spaces, brackets, dashes and a leading +.',
    ]);
  });

  it.each(['12345', '+1234567890123456'])('rejects %s (too few or too many digits)', (phone) => {
    expect(errorsFor({ ...VALID_DETAILS, phone }).phone).toEqual([
      'Enter a valid mobile number, including the country code.',
    ]);
  });
});
