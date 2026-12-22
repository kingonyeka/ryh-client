import { z } from 'zod';

// A member's consultations (references/api-reference.md → Booking a consultation, The visit).

/** Where the visit stands, and what the member may still do. */
export const visitSchema = z.object({
  /** scheduled → waiting → admitted → in_progress → completed; or no_show, missed. */
  state: z.string(),
  /** The last moment to move or cancel it (24 hours before). */
  changeBy: z.string(),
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
  /** "BK-CXAL7X" */
  reference: z.string().nullish(),
  /** The order that paid for it; null for a free follow-up. */
  orderId: z.string().nullish(),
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
  /** GET /bookings only (past visits): can it be rated, and its rating if it has one. */
  canReview: z.boolean().optional(),
  review: z.object({ rating: z.number() }).nullish(),
});

/**
 * GET and PUT /bookings/:id/intake: Dr. Dieter's routine questions before the call. He edits the
 * list, so nothing here is fixed.
 */
export const intakeQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  helpText: z.string().nullable(),
  /** text, long_text, number, yes_no ("yes"/"no") or scale ("1" to "5") */
  kind: z.string(),
  required: z.boolean(),
  answer: z.string().nullable(),
});

export const intakeSchema = z.object({
  submittedAt: z.string().nullable(),
  /** false once the call has started. */
  editable: z.boolean(),
  questions: z.array(intakeQuestionSchema),
});

/** POST /bookings/calendar-feed → 201: a subscription with every visit. */
export const calendarFeedSchema = z.object({ url: z.string(), webcalUrl: z.string() });

/** GET /bookings: upcoming soonest first, past latest first (cancelled ones are in `past`). */
export const bookingListSchema = z.object({
  upcoming: z.array(memberBookingSchema),
  past: z.array(memberBookingSchema),
});

export type Visit = z.infer<typeof visitSchema>;
export type MemberBooking = z.infer<typeof memberBookingSchema>;
export type Intake = z.infer<typeof intakeSchema>;
export type IntakeQuestion = z.infer<typeof intakeQuestionSchema>;
export type BookingList = z.infer<typeof bookingListSchema>;
