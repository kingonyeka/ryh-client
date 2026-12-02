import { z } from 'zod';

// Field rules from the identity API (references/api-reference.md → Field rules).
const EMAIL_MAX_LENGTH = 254;

/** Email field shared by sign-up, log in and password reset. One message per failure. */
export const emailSchema = z
  .string()
  .trim()
  .min(1, { message: 'Enter your email address.', abort: true })
  .max(EMAIL_MAX_LENGTH, { message: 'Use 254 characters or fewer.', abort: true })
  .pipe(z.email('Enter a valid email address, like name@example.com.'));
