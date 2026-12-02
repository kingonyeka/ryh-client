import { z } from 'zod';

import { meetsPasswordRules } from './password-strength';

// Field rule from the identity API (references/api-reference.md → Field rules).
const PASSWORD_MAX_LENGTH = 128;

/** A new password and its confirmation (sign-up step 3, reset password). */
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
