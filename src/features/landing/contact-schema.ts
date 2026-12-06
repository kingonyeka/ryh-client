import { z } from 'zod';

import { emailSchema } from '@/lib/email-schema';

import { MESSAGE_MAX_LENGTH, REQUEST_TYPES, type RequestType } from './content/contact';

const NAME_MAX_LENGTH = 80;
// US numbers as people type them: 10 digits, optionally with +1, spaces, dots, dashes, brackets.
const US_PHONE = /^(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
const REQUEST_TYPE_VALUES = REQUEST_TYPES.map((type) => type.value) as [
  RequestType,
  ...RequestType[],
];

/** Contact us form (frame 05). Phone and additional info are optional. */
export const contactRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Enter your name.')
    .max(NAME_MAX_LENGTH, `Use ${NAME_MAX_LENGTH} characters or fewer.`),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || US_PHONE.test(value), {
      message: 'Enter a US phone number, like (214) 555-0187, or leave it empty.',
    }),
  requestType: z.enum(REQUEST_TYPE_VALUES, { message: 'Choose a request type.' }),
  message: z
    .string()
    .trim()
    .max(MESSAGE_MAX_LENGTH, `Use ${MESSAGE_MAX_LENGTH} characters or fewer.`),
  consent: z.literal(true, { message: 'Tick the box so we can contact you about this request.' }),
});

export type ContactRequest = z.infer<typeof contactRequestSchema>;
export type ContactField = keyof ContactRequest;

/** What the contact endpoint is expected to answer: the reference shown in "Message sent". */
export const contactResponseSchema = z.object({ reference: z.string().min(1) });

export type ContactResponse = z.infer<typeof contactResponseSchema>;
