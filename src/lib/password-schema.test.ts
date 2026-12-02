import { z } from 'zod';

import { passwordSchema } from './password-schema';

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
