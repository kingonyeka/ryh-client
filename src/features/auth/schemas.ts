import { z } from 'zod';

import { emailSchema } from '@/lib/email-schema';

// Log in only checks that a password was typed; the API decides whether it is right.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
  rememberMe: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;

/** "Email me a sign-in link" needs only the email; the password is ignored. */
export const signInLinkSchema = z.object({ email: emailSchema });

/** FP·01 "Reset your password". */
export const forgotPasswordSchema = z.object({ email: emailSchema });
