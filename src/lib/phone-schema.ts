import { z } from 'zod';

// Field rules from the identity API (references/api-reference.md → Field rules), shared by
// sign-up and Profile → Change mobile number.
export const PHONE_MIN_DIGITS = 8;
// E.164 allows at most 15 digits including the country code.
export const PHONE_MAX_DIGITS = 15;
// The API needs the country code; spaces, brackets and dashes are fine.
export const PHONE_FORMAT = /^\+[\d\s()-]+$/;

export const PHONE_FORMAT_MESSAGE = 'Start with + and your country code, e.g. +1 555 014 2290.';
export const PHONE_LENGTH_MESSAGE = 'Enter a valid mobile number, including the country code.';

export function countDigits(value: string) {
  return value.replace(/\D/g, '').length;
}

export function hasPhoneLength(value: string) {
  const digits = countDigits(value);
  return digits >= PHONE_MIN_DIGITS && digits <= PHONE_MAX_DIGITS;
}

/** A mobile number that must be filled in. One message per failure. */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, { message: 'Enter your mobile number.', abort: true })
  .refine((value) => PHONE_FORMAT.test(value), { message: PHONE_FORMAT_MESSAGE, abort: true })
  .refine(hasPhoneLength, { message: PHONE_LENGTH_MESSAGE });
