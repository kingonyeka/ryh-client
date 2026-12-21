import { z } from 'zod';

import { emailSchema } from '@/lib/email-schema';
import {
  hasPhoneLength,
  PHONE_FORMAT,
  PHONE_FORMAT_MESSAGE,
  PHONE_LENGTH_MESSAGE,
} from '@/lib/phone-schema';

// Field rules from the identity API (references/api-reference.md → Field rules).
const FULL_NAME_MIN_LENGTH = 2;
const FULL_NAME_MAX_LENGTH = 100;

// `abort` stops at the first failed check so each field reports one clear message.
export const detailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, { message: 'Enter your full name.', abort: true })
    .min(FULL_NAME_MIN_LENGTH, { message: 'Enter at least 2 characters.', abort: true })
    .max(FULL_NAME_MAX_LENGTH, 'Use 100 characters or fewer.'),
  email: emailSchema,
  // Optional (user; the API accepts it missing): left empty, the code goes by email only.
  // Filled in, it must be valid.
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || PHONE_FORMAT.test(value), {
      message: PHONE_FORMAT_MESSAGE,
      abort: true,
    })
    .refine((value) => value === '' || hasPhoneLength(value), { message: PHONE_LENGTH_MESSAGE }),
});

export type SignupDetails = z.infer<typeof detailsSchema>;

export const CODE_LENGTH = 6;

// Shared with password reset; kept here so sign-up imports stay in one place.
export { passwordSchema } from '@/lib/password-schema';

export const codeSchema = z
  .string()
  .regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), `Enter all ${CODE_LENGTH} digits.`);
