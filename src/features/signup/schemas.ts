import { z } from 'zod';

import { meetsPasswordRules } from './password-strength';

const PHONE_MIN_DIGITS = 7;
// E.164 allows at most 15 digits including the country code.
const PHONE_MAX_DIGITS = 15;
const PHONE_ALLOWED_CHARACTERS = /^\+?[\d\s()-]+$/;

function countDigits(value: string) {
  return value.replace(/\D/g, '').length;
}

export const detailsSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .pipe(z.email('Enter a valid email address, like name@example.com.')),
  // `abort` stops at the first failed check so each field reports one clear message.
  phone: z
    .string()
    .trim()
    .min(1, { message: 'Enter your mobile number.', abort: true })
    .regex(PHONE_ALLOWED_CHARACTERS, {
      message: 'Use only numbers, spaces, brackets, dashes and a leading +.',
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
