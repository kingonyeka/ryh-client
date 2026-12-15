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
      /** active, or paused (a missed instalment) */
      status: z.string(),
      /** upcoming, running or finished (the last class is over) */
      state: z.string(),
      cohort: z.object({ id: z.string(), name: z.string(), startsOn: z.string() }),
    }),
  ),
  /** The enrolment running now, else the next one; null when there's neither. */
  currentEnrolmentId: z.string().nullable(),
  hold: z.object({ holdId: z.string(), cohortId: z.string(), expiresAt: z.string() }).nullable(),
  onWaitlist: z.boolean(),
});

/** A live class, as the dashboard and the schedule show it. */
const classSessionSchema = z.object({
  id: z.string(),
  week: z.number(),
  title: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  /** When "Join" opens (10 minutes before). */
  joinOpensAt: z.string(),
  cancelled: z.boolean(),
});

const programWeekSchema = z.object({
  week: z.number(),
  title: z.string(),
  quiz: z
    .object({
      title: z.string(),
      /** opens_with_week, open, passed or not_passed */
      status: z.string(),
    })
    .nullable(),
  lessons: z.array(
    z.object({
      title: z.string(),
      minutes: z.number(),
      /** Missing for a reading. */
      videoId: z.string().nullish(),
      watched: z.boolean(),
    }),
  ),
  contentOpen: z.boolean(),
});

/** One thing to do this week; `at` is when the class starts, or what's due. */
const weekTaskSchema = z.object({
  /** lessons, live, assignment or quiz */
  kind: z.string(),
  title: z.string(),
  detail: z.string().nullish(),
  at: z.string().nullish(),
  done: z.boolean(),
});

/** GET /coaching/enrolments/:id: the dashboard (the parts shown so far). */
export const enrolmentSchema = z.object({
  id: z.string(),
  /** active or paused */
  status: z.string(),
  program: z.object({ title: z.string(), weeks: z.number() }),
  cohort: z.object({ name: z.string(), startsOn: z.string(), members: z.number() }),
  progress: z.object({
    week: z.number(),
    of: z.number(),
    percent: z.number(),
    started: z.boolean(),
    startsInDays: z.number().nullable(),
  }),
  thisWeek: z
    .object({
      week: z.number(),
      title: z.string(),
      session: classSessionSchema.nullable(),
      todo: z.array(weekTaskSchema),
      done: z.number(),
    })
    .nullable(),
  weeks: z.array(programWeekSchema),
  /** The group, as "TA" / "Tolu A."; `you` marks the member. */
  members: z.array(z.object({ initials: z.string(), name: z.string(), you: z.boolean() })),
});

/** GET /coaching/enrolments/:id/schedule: every class (week 0 is the welcome call). */
export const scheduleSchema = z.object({ sessions: z.array(classSessionSchema) });

/** GET /coaching/enrolments/:id/assignments: the dates are null until the week has a class. */
export const assignmentListSchema = z.object({
  assignments: z.array(
    z.object({
      week: z.number(),
      title: z.string(),
      dueAt: z.string().nullable(),
      /** opens_with_week, open, draft, submitted or reviewed */
      state: z.string(),
    }),
  ),
});

/** GET /coaching/enrolments/:id/quizzes */
export const quizListSchema = z.object({
  quizzes: z.array(
    z.object({
      week: z.number(),
      title: z.string(),
      questionCount: z.number(),
      closesAt: z.string().nullable(),
      /** opens_with_week, open, in_progress, passed or not_passed */
      state: z.string(),
    }),
  ),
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
export type Enrolment = z.infer<typeof enrolmentSchema>;
export type ClassSession = z.infer<typeof classSessionSchema>;
export type ProgramWeek = z.infer<typeof programWeekSchema>;
export type WeekTask = z.infer<typeof weekTaskSchema>;
export type Assignment = z.infer<typeof assignmentListSchema>['assignments'][number];
export type Quiz = z.infer<typeof quizListSchema>['quizzes'][number];
export type Waitlist = z.infer<typeof waitlistSchema>;
export type CalendarLinks = z.infer<typeof calendarLinksSchema>;
export type Screening = z.infer<typeof screeningSchema>;
export type ScreeningAnswer = z.infer<typeof screeningAnswerSchema>;
export type ScreeningResult = z.infer<typeof screeningResultSchema>;
