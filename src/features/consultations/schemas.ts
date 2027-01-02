import { z } from 'zod';

// A member's consultations (references/api-reference.md → Booking a consultation, The visit).

/** Where the visit stands, and what the member may still do. */
export const visitSchema = z.object({
  /** scheduled → waiting → admitted → in_progress → completed; or no_show, missed. */
  state: z.string(),
  /** The last moment to move or cancel it (`cancellation.freeUntilHours` before). */
  changeBy: z.string(),
  canReschedule: z.boolean(),
  canCancel: z.boolean(),
  /** The rules staff set: how late it can be changed for free, and how often moved. */
  cancellation: z.object({ freeUntilHours: z.number(), maxReschedules: z.number() }).optional(),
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

/** GET /bookings: upcoming soonest first, past latest first (cancelled ones are in `past`). */
export const bookingListSchema = z.object({
  upcoming: z.array(memberBookingSchema),
  past: z.array(memberBookingSchema),
});

/**
 * GET /bookings/:id/prep: "Before your visit" (C·A4). Readings, uploads and weigh-ins tick
 * themselves from the health record; check-ins and custom tasks are ticked by the member.
 */
export const prepTaskSchema = z.object({
  id: z.string(),
  /** readings, upload, weigh_in, checkin or custom */
  kind: z.string(),
  /** "Log your blood pressure each morning" */
  label: z.string(),
  /** readings: which reading ("blood_pressure") and how many. */
  healthKind: z.string().nullish(),
  count: z.number().nullish(),
  /** upload: "YYYY-MM-DD", the day it's wanted by. */
  dueOn: z.string().nullish(),
  /** checkin / custom: when it was ticked. */
  doneAt: z.string().nullish(),
  progress: z.object({ done: z.number(), of: z.number() }),
  done: z.boolean(),
});

export const visitPrepSchema = z.object({
  bookingId: z.string(),
  startsAt: z.string(),
  prep: z
    .object({
      /** "What we'll cover" */
      agenda: z.array(z.string()),
      note: z.string().nullable(),
      tasks: z.array(prepTaskSchema),
      done: z.number(),
      total: z.number(),
    })
    .nullable(),
});

export type Visit = z.infer<typeof visitSchema>;
export type MemberBooking = z.infer<typeof memberBookingSchema>;
export type Intake = z.infer<typeof intakeSchema>;
export type PrepTask = z.infer<typeof prepTaskSchema>;
export type VisitPrep = z.infer<typeof visitPrepSchema>;
export type IntakeQuestion = z.infer<typeof intakeQuestionSchema>;
export type BookingList = z.infer<typeof bookingListSchema>;
