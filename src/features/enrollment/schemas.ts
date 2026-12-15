import { z } from 'zod';

// The 12-week program's sign-up (references/api-reference.md → The 12-week program).

/** GET /coaching/cohorts: a start date people can pick. */
export const cohortSchema = z.object({
  id: z.string(),
  /** "January 2027" */
  name: z.string(),
  /** The first day (YYYY-MM-DD). */
  startsOn: z.string(),
  timeZone: z.string(),
  /** "Tuesdays · 7:00 PM ET", in the cohort's zone. */
  schedule: z.string().nullable(),
  classCount: z.number(),
  welcomeCallAt: z.string().nullish(),
  capacity: z.number(),
  placesLeft: z.number(),
  /** Taking sign-ups now (for anyone, or the waitlist first). */
  signupsOpen: z.boolean(),
  signupsOpenAt: z.string().nullish(),
});

export const cohortListSchema = z.object({ cohorts: z.array(cohortSchema) });

/** POST /coaching/cohorts/:id/holds → 201: the place, held for 15 minutes. */
export const holdSchema = z.object({
  holdId: z.string(),
  cohortId: z.string(),
  expiresAt: z.string(),
  /** Sent to POST /checkout as the item's product and metadata. */
  checkout: z.object({ productSlug: z.string(), metadata: z.record(z.string(), z.string()) }),
});

/** GET /coaching/me: their places, and a hold to resume paying for. */
export const coachingMeSchema = z.object({
  enrolments: z.array(
    z.object({
      id: z.string(),
      /** active, paused… */
      status: z.string(),
      cohort: z.object({ id: z.string(), name: z.string(), startsOn: z.string() }),
    }),
  ),
  hold: z.object({ holdId: z.string(), cohortId: z.string(), expiresAt: z.string() }).nullable(),
  onWaitlist: z.boolean(),
});

/** GET / POST /coaching/waitlist */
export const waitlistSchema = z.object({
  onWaitlist: z.boolean(),
  position: z.number().nullish(),
  signupsOpenAt: z.string().nullish(),
});

/** POST /coaching/calendar: every class, as a calendar subscription. */
export const calendarLinksSchema = z.object({
  webcalUrl: z.string(),
  googleUrl: z.string(),
  outlookUrl: z.string(),
});

/**
 * A safety-check answer (GET / POST /coaching/screening). `reasons` are the keys answered "yes";
 * `validUntil` is when a pass runs out (90 days), null when it isn't a pass.
 */
const screeningAnswerSchema = z.object({
  id: z.string(),
  eligible: z.boolean(),
  reasons: z.array(z.string()),
  answeredAt: z.string(),
  validUntil: z.string().nullable(),
});

/** GET /coaching/screening: the four questions, in order, and their latest answer. */
export const screeningSchema = z.object({
  questions: z.array(z.object({ key: z.string(), text: z.string() })),
  latest: screeningAnswerSchema.nullable(),
});

/** POST /coaching/screening → 201: the answer, and what to show next. */
export const screeningResultSchema = screeningAnswerSchema.extend({
  next: z.enum(['choose_cohort', 'book_consultation']),
});

export type Cohort = z.infer<typeof cohortSchema>;
export type Hold = z.infer<typeof holdSchema>;
export type CoachingMe = z.infer<typeof coachingMeSchema>;
export type Waitlist = z.infer<typeof waitlistSchema>;
export type CalendarLinks = z.infer<typeof calendarLinksSchema>;
export type Screening = z.infer<typeof screeningSchema>;
export type ScreeningAnswer = z.infer<typeof screeningAnswerSchema>;
export type ScreeningResult = z.infer<typeof screeningResultSchema>;
