import { z } from 'zod';

import { emailSchema } from '@/lib/email-schema';

// Field rules from the identity API (references/api-reference.md → Field rules).
const FULL_NAME_MIN_LENGTH = 2;
const FULL_NAME_MAX_LENGTH = 100;
const PHONE_MIN_DIGITS = 8;
// E.164 allows at most 15 digits including the country code.
const PHONE_MAX_DIGITS = 15;
// The API needs the country code; spaces, brackets and dashes are fine.
const PHONE_FORMAT = /^\+[\d\s()-]+$/;

function countDigits(value: string) {
  return value.replace(/\D/g, '').length;
}

// `abort` stops at the first failed check so each field reports one clear message.
export const detailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, { message: 'Enter your full name.', abort: true })
    .min(FULL_NAME_MIN_LENGTH, { message: 'Enter at least 2 characters.', abort: true })
    .max(FULL_NAME_MAX_LENGTH, 'Use 100 characters or fewer.'),
  email: emailSchema,
  // Optional (user): left empty, the code goes by email only. Filled in, it must be valid.
  // TODO(api): the identity API must accept a missing phone on POST /auth/register.
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || PHONE_FORMAT.test(value), {
      message: 'Start with + and your country code, e.g. +1 555 014 2290.',
      abort: true,
    })
    .refine(
      (value) => {
        if (value === '') return true;
        const digits = countDigits(value);
        return digits >= PHONE_MIN_DIGITS && digits <= PHONE_MAX_DIGITS;
      },
      { message: 'Enter a valid mobile number, including the country code.' },
    ),
});

export type SignupDetails = z.infer<typeof detailsSchema>;

export const CODE_LENGTH = 6;

// Shared with password reset; kept here so sign-up imports stay in one place.
export { passwordSchema } from '@/lib/password-schema';

export const codeSchema = z
  .string()
  .regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), `Enter all ${CODE_LENGTH} digits.`);
