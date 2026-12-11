import { z } from 'zod';

import { emailSchema } from '@/lib/email-schema';

import {
  MESSAGE_MAX_LENGTH,
  MESSAGE_MIN_LENGTH,
  REQUEST_TYPES,
  type RequestType,
} from './content/contact';

// The contact API's rules (references/api-reference.md → Contact us).
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;
// US numbers as people type them: 10 digits, optionally with +1, spaces, dots, dashes, brackets.
const US_PHONE = /^(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
const REQUEST_TYPE_VALUES = REQUEST_TYPES.map((type) => type.value) as [
  RequestType,
  ...RequestType[],
];

/** Contact us form (frame 05). Phone is optional. */
export const contactRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, { message: 'Enter your name.', abort: true })
    .min(NAME_MIN_LENGTH, { message: 'Enter at least 2 characters.', abort: true })
    .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer.`),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || US_PHONE.test(value), {
      message: 'Enter a US phone number, like (214) 555-0187, or leave it empty.',
    }),
  requestType: z.enum(REQUEST_TYPE_VALUES, { message: 'Choose a request type.' }),
  // The API needs at least 10 characters (user, 2026-12-10: required, up to 500).
  message: z
    .string()
    .trim()
    .min(1, { message: 'Tell us a little about your request.', abort: true })
    .min(MESSAGE_MIN_LENGTH, {
      message: `Use at least ${MESSAGE_MIN_LENGTH} characters.`,
      abort: true,
    })
    .max(MESSAGE_MAX_LENGTH, `Use ${MESSAGE_MAX_LENGTH} characters or fewer.`),
  consent: z.literal(true, { message: 'Tick the box so we can contact you about this request.' }),
});

export type ContactRequest = z.infer<typeof contactRequestSchema>;
export type ContactField = keyof ContactRequest;

/** POST /contact → 201: the reference shown in "Message sent" and where the copy went. */
export const contactResponseSchema = z.object({
  reference: z.string().min(1),
  topic: z.string(),
  receivedAt: z.string(),
  email: z.string(),
});

export type ContactResponse = z.infer<typeof contactResponseSchema>;
