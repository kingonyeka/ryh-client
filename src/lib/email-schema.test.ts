import { z } from 'zod';

import { emailSchema } from './email-schema';

function errorFor(value: string) {
  const result = emailSchema.safeParse(value);
  return result.success ? undefined : z.flattenError(result.error).formErrors;
}

describe('emailSchema', () => {
  it('accepts a valid address and trims it', () => {
    expect(emailSchema.parse('  test@example.com ')).toBe('test@example.com');
  });

  it.each([
    ['', 'Enter your email address.'],
    ['   ', 'Enter your email address.'],
    ['test@', 'Enter a valid email address, like name@example.com.'],
    [`${'a'.repeat(250)}@example.com`, 'Use 254 characters or fewer.'],
  ])('rejects %p with one clear message', (value, message) => {
    expect(errorFor(value)).toEqual([message]);
  });
});
