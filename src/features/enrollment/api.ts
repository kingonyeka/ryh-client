import { z } from 'zod';

import { api } from '@/lib/api-client';

import {
  assignmentListSchema,
  calendarLinksSchema,
  coachingMeSchema,
  cohortListSchema,
  cohortSchema,
  enrolmentSchema,
  holdSchema,
  quizListSchema,
  replayListSchema,
  scheduleSchema,
  screeningResultSchema,
  screeningSchema,
  waitlistSchema,
} from './schemas';

// The 12-week program (references/api-reference.md → The 12-week program). Public.

/** GET /coaching/program: the landing page ("Join the next cohort", "No cohort open"). */
const programSchema = z.object({
  program: z.object({
    title: z.string(),
    maxPeople: z.number(),
    weeks: z.number(),
    coach: z.object({ name: z.string(), title: z.string() }),
  }),
  /** "What a week looks like". */
  week: z.object({
    liveClassMinutes: z.number(),
    lessons: z.object({ min: z.number(), max: z.number() }).nullable(),
    quizQuestions: z.number(),
  }),
  weeks: z.array(z.object({ week: z.number(), title: z.string(), summary: z.string() })),
  /** The next cohort with places, or null when none is open. */
  nextCohort: cohortSchema.nullable(),
  otherCohorts: z.array(cohortSchema),
  /** "No cohort open right now: sign-ups open …", and when that cohort starts. */
  nextSignupsOpenAt: z.string().nullable(),
  nextSignupsCohortStartsOn: z.string().nullable(),
  stats: z.object({
    cohortsCompleted: z.number(),
    attendanceRate: z.number().nullable(),
    averageRating: z.number().nullable(),
  }),
});

type ProgramLanding = z.infer<typeof programSchema>;

export type Program = Omit<ProgramLanding, 'program'> &
  Omit<ProgramLanding['program'], 'weeks'> & {
    /** How many weeks the program runs (12); `weeks` lists them. */
    weekCount: number;
  };

export async function getProgram(): Promise<Program> {
  const { program, ...landing } = programSchema.parse(
    await api<unknown>('/coaching/program', { auth: false }),
  );
  const { weeks: weekCount, ...about } = program;
  return { ...landing, ...about, weekCount };
}

// Signing up: members only (api() sends their token).

/** "Pick your start date": open cohorts that haven't started. */
export async function getCohorts() {
  return cohortListSchema.parse(await api<unknown>('/coaching/cohorts')).cohorts;
}

/** "Before you start": the safety check's questions and the member's latest answer. */
export async function getScreening() {
  return screeningSchema.parse(await api<unknown>('/coaching/screening'));
}

/**
 * Sends every answer (true = "yes"). Any "yes" means a consultation first. No Idempotency-Key:
 * the API takes one only on checkout, and a repeat simply records a newer answer.
 */
export async function submitScreening(answers: Record<string, boolean>) {
  return screeningResultSchema.parse(
    await api<unknown>('/coaching/screening', { method: 'POST', body: { answers } }),
  );
}

/**
 * Continue on S3: holds a place for 15 minutes (a new hold replaces the old one). Needs a passed
 * safety check (`409 screening_required`, `403 screening_not_eligible`).
 */
export async function holdPlace(cohortId: string) {
  return holdSchema.parse(
    await api<unknown>(`/coaching/cohorts/${encodeURIComponent(cohortId)}/holds`, {
      method: 'POST',
      body: {},
    }),
  );
}

/** Back on S4: lets the place go. */
export async function releasePlace(holdId: string) {
  await api<void>(`/coaching/holds/${encodeURIComponent(holdId)}`, { method: 'DELETE' });
}

/** Their places and current hold; polled after paying until the place shows. */
export async function getCoachingMe() {
  return coachingMeSchema.parse(await api<unknown>('/coaching/me'));
}

const enrolmentPath = (id: string) => `/coaching/enrolments/${encodeURIComponent(id)}`;

/** The program dashboard and Overview: progress, this week, the weeks, the group, replays. */
export async function getEnrolment(id: string) {
  return enrolmentSchema.parse(await api<unknown>(enrolmentPath(id)));
}

/** The Schedule tab: every class, and whether they came. */
export async function getSchedule(id: string) {
  return scheduleSchema.parse(await api<unknown>(`${enrolmentPath(id)}/schedule`));
}

/** The Assignments tab: every week's assignment, what's due and "Your progress". */
export async function getAssignments(id: string) {
  return assignmentListSchema.parse(await api<unknown>(`${enrolmentPath(id)}/assignments`));
}

/** The Quizzes tab: every week's quiz and "Your quiz scores". */
export async function getQuizzes(id: string) {
  return quizListSchema.parse(await api<unknown>(`${enrolmentPath(id)}/quizzes`));
}

/** The Replays tab: recorded classes, what they watched, how long replays are kept. */
export async function getReplays(id: string) {
  return replayListSchema.parse(await api<unknown>(`${enrolmentPath(id)}/replays`));
}

/** Every date of the program: classes, when assignments are due and quizzes close. */
export async function getProgramDates(id: string) {
  const [schedule, assignments, quizzes] = await Promise.all([
    getSchedule(id),
    getAssignments(id),
    getQuizzes(id),
  ]);
  return {
    sessions: schedule.sessions,
    assignments: assignments.assignments,
    quizzes: quizzes.quizzes,
  };
}

export type ProgramDates = Awaited<ReturnType<typeof getProgramDates>>;

/** CE·06: their place on the waitlist, or `onWaitlist: false`. */
export async function getWaitlist() {
  return waitlistSchema.parse(await api<unknown>('/coaching/waitlist'));
}

export async function joinWaitlist() {
  return waitlistSchema.parse(await api<unknown>('/coaching/waitlist', { method: 'POST' }));
}

/** "Leave the waitlist" → 204. */
export async function leaveWaitlist() {
  await api<void>('/coaching/waitlist', { method: 'DELETE' });
}

/** "Add to calendar": a subscription with every class (a new link retires the old one). */
export async function getCalendarLinks() {
  return calendarLinksSchema.parse(await api<unknown>('/coaching/calendar', { method: 'POST' }));
}
