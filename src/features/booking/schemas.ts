import { z } from 'zod';

import { emailSchema } from '@/lib/email-schema';

// Booking a consultation (references/api-reference.md → Booking a consultation).

export const VISIT_TYPES = ['fit', 'strategy'] as const;
export type VisitType = (typeof VISIT_TYPES)[number];

export const consultationTypeSchema = z.object({
  key: z.string(),
  name: z.string(),
  shortName: z.string(),
  minutes: z.number(),
  productSlug: z.string(),
  description: z.string().nullish(),
});

export const consultationTypesSchema = z.object({
  /** false: Dr. Dieter isn't taking new bookings; Choose offers the waitlist (BK·03). */
  acceptingBookings: z.boolean().optional(),
  types: z.array(consultationTypeSchema),
});

/** POST /consultations/waitlist → 201 */
export const waitlistEntrySchema = z.object({
  id: z.string(),
  email: z.string(),
  visitType: z.string().nullish(),
  position: z.number().nullish(),
});

export type ConsultationCatalogue = z.infer<typeof consultationTypesSchema>;

export type ConsultationType = z.infer<typeof consultationTypeSchema>;

const slotSchema = z.object({
  startsAt: z.string(),
  label: z.string(),
  /** morning (before 12), afternoon (before 5) or evening, in the viewer's zone. */
  period: z.string(),
  available: z.boolean(),
});

const daySchema = z.object({
  date: z.string(),
  weekday: z.string(),
  open: z.number(),
  closed: z.boolean(),
  slots: z.array(slotSchema),
});

export const availabilitySchema = z.object({
  timeZone: z.string(),
  zoneLabel: z.string(),
  from: z.string(),
  to: z.string(),
  nextAvailable: z.string().nullable(),
  /** false: Dr. Dieter isn't taking bookings (every day is empty). */
  acceptingBookings: z.boolean().optional(),
  /** false: this consultation type is switched off. */
  bookable: z.boolean().optional(),
  days: z.array(daySchema),
});

export const bookingSchema = z.object({
  id: z.string(),
  /** "BK-CXAL7X" */
  reference: z.string().nullish(),
  /** Once paid: the order behind it. */
  orderId: z.string().nullish(),
  status: z.string(),
  visitType: z.object({ key: z.string(), shortName: z.string(), minutes: z.number() }),
  startsAt: z.string(),
  timeZone: z.string(),
  local: z.object({ date: z.string(), time: z.string(), zone: z.string() }),
  hold: z.object({ expiresAt: z.string() }).nullable(),
  details: z.object({
    fullName: z.string().nullable(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
  }),
  detailsComplete: z.boolean(),
  /** Once details are in and the time is still held: what payment sends to checkout. */
  checkout: z
    .object({
      productSlug: z.string(),
      metadata: z.record(z.string(), z.string()),
      guest: z
        .object({ fullName: z.string(), email: z.string(), phone: z.string().nullable() })
        .nullable(),
    })
    .nullish(),
});

export const heldBookingSchema = z.object({
  booking: bookingSchema,
  /** Guests only: sent back as X-Booking-Token. */
  guestToken: z.string().optional(),
});

/** `409 slot_taken` carries the next free times (up to three). */
export const nextAvailableSchema = z.array(z.object({ startsAt: z.string(), label: z.string() }));

export type Slot = z.infer<typeof slotSchema>;
export type AvailabilityDay = z.infer<typeof daySchema>;
export type Availability = z.infer<typeof availabilitySchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type SuggestedTime = z.infer<typeof nextAvailableSchema>[number];

// "Your details" rules, as the consultation API checks them (PUT /bookings/:id/details).
const FULL_NAME_MIN_LENGTH = 2;
const FULL_NAME_MAX_LENGTH = 120;
// Spaces, brackets, dots and dashes are dropped before the E.164 check, as the API does.
const PHONE_SEPARATORS = /[\s().-]/g;
const E164 = /^\+[1-9]\d{7,14}$/;

// `abort` stops at the first failed check so each field reports one clear message.
export const bookingDetailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, { message: 'Enter your full name.', abort: true })
    .min(FULL_NAME_MIN_LENGTH, { message: 'Enter at least 2 characters.', abort: true })
    .max(FULL_NAME_MAX_LENGTH, 'Use 120 characters or fewer.'),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .min(1, { message: 'Enter your mobile number.', abort: true })
    .refine((value) => value.startsWith('+'), {
      message: 'Start with + and your country code, e.g. +1 555 014 2290.',
      abort: true,
    })
    .transform((value) => value.replace(PHONE_SEPARATORS, ''))
    .refine((value) => E164.test(value), {
      message: 'Enter a valid mobile number, including the country code.',
    }),
});

export type BookingDetailsInput = z.input<typeof bookingDetailsSchema>;
