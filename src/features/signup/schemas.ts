import { z } from 'zod';

import { meetsPasswordRules } from './password-strength';

// Field rules from the identity API (references/api-reference.md → Field rules).
const FULL_NAME_MIN_LENGTH = 2;
const FULL_NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 254;
const PHONE_MIN_DIGITS = 8;
// E.164 allows at most 15 digits including the country code.
const PHONE_MAX_DIGITS = 15;
// The API needs the country code; spaces, brackets and dashes are fine.
const PHONE_FORMAT = /^\+[\d\s()-]+$/;
export const PASSWORD_MAX_LENGTH = 128;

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
  email: z
    .string()
    .trim()
    .min(1, { message: 'Enter your email address.', abort: true })
    .max(EMAIL_MAX_LENGTH, { message: 'Use 254 characters or fewer.', abort: true })
    .pipe(z.email('Enter a valid email address, like name@example.com.')),
  phone: z
    .string()
    .trim()
    .min(1, { message: 'Enter your mobile number.', abort: true })
    .regex(PHONE_FORMAT, {
      message: 'Start with + and your country code, e.g. +1 555 014 2290.',
      abort: true,
    })
    .refine(
      (value) => {
        const digits = countDigits(value);
        return digits >= PHONE_MIN_DIGITS && digits <= PHONE_MAX_DIGITS;
      },
      { message: 'Enter a valid mobile number, including the country code.' },
    ),
});

export type SignupDetails = z.infer<typeof detailsSchema>;

export const CODE_LENGTH = 6;

export const passwordSchema = z
  .object({
    password: z
      .string()
      .max(PASSWORD_MAX_LENGTH, { message: 'Use 128 characters or fewer.', abort: true })
      .refine(meetsPasswordRules, 'Use 8+ characters with a number and an uppercase letter.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  });

export const codeSchema = z
  .string()
  .regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), `Enter all ${CODE_LENGTH} digits.`);
