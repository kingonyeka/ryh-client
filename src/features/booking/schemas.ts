import { z } from 'zod';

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

export const consultationTypesSchema = z.object({ types: z.array(consultationTypeSchema) });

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
  days: z.array(daySchema),
});

export const bookingSchema = z.object({
  id: z.string(),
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
