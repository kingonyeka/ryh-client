import { z } from 'zod';

// A member's consultations (references/api-reference.md → Booking a consultation, The visit).

/** Where the visit stands, and what the member may still do. */
export const visitSchema = z.object({
  /** scheduled → waiting → admitted → in_progress → completed; or no_show, missed. */
  state: z.string(),
  canReschedule: z.boolean(),
  canCancel: z.boolean(),
  /** Dr. Dieter locked the date: the member was asked to pick a new time. */
  rebookRequested: z.boolean(),
  /** When the waiting room opens (15 minutes before). */
  checkInFrom: z.string(),
  canCheckIn: z.boolean(),
});

export const memberBookingSchema = z.object({
  id: z.string(),
  /** confirmed, cancelled, or conflict (paid after the hold ran out and the time was taken). */
  status: z.string(),
  visitType: z.object({
    key: z.string(),
    name: z.string(),
    shortName: z.string(),
    minutes: z.number(),
  }),
  clinician: z.object({ name: z.string(), title: z.string() }),
  startsAt: z.string(),
  endsAt: z.string(),
  /** null unless the booking is confirmed. */
  visit: visitSchema.nullish(),
});

/** GET /bookings: upcoming soonest first, past latest first (cancelled ones are in `past`). */
export const bookingListSchema = z.object({
  upcoming: z.array(memberBookingSchema),
  past: z.array(memberBookingSchema),
});

export type Visit = z.infer<typeof visitSchema>;
export type MemberBooking = z.infer<typeof memberBookingSchema>;
export type BookingList = z.infer<typeof bookingListSchema>;
