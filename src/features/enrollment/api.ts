import { z } from 'zod';

import { api } from '@/lib/api-client';

import {
  assignmentListSchema,
  calendarLinksSchema,
  coachingMeSchema,
  cohortListSchema,
  enrolmentSchema,
  holdSchema,
  quizListSchema,
  scheduleSchema,
  screeningResultSchema,
  screeningSchema,
  waitlistSchema,
} from './schemas';

// The 12-week program (references/api-reference.md → The 12-week program). Public.

const cohortSchema = z.object({
  /** The first class's date (YYYY-MM-DD). */
  startsOn: z.string(),
  capacity: z.number(),
  placesLeft: z.number(),
});

const programSchema = z.object({
  program: z.object({ title: z.string(), maxPeople: z.number() }),
  /** The next cohort with places, or null when none is open. */
  nextCohort: cohortSchema.nullable().optional(),
  /** "No cohort open right now: sign-ups open …" */
  nextSignupsOpenAt: z.string().nullish(),
});

export type Program = z.infer<typeof programSchema>['program'] & {
  nextCohort: z.infer<typeof cohortSchema> | null;
  nextSignupsOpenAt?: string | null;
};

/** The program's details; only what the pages use so far is read. */
export async function getProgram(): Promise<Program> {
  const { program, nextCohort, nextSignupsOpenAt } = programSchema.parse(
    await api<unknown>('/coaching/program', { auth: false }),
  );
  return { ...program, nextCohort: nextCohort ?? null, nextSignupsOpenAt };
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

/** The program dashboard: progress, this week, the weeks and the group. */
export async function getEnrolment(id: string) {
  return enrolmentSchema.parse(
    await api<unknown>(`/coaching/enrolments/${encodeURIComponent(id)}`),
  );
}

/** Every date of the program: classes, when assignments are due and quizzes close. */
export async function getProgramDates(id: string) {
  const path = `/coaching/enrolments/${encodeURIComponent(id)}`;
  const [schedule, assignments, quizzes] = await Promise.all([
    api<unknown>(`${path}/schedule`),
    api<unknown>(`${path}/assignments`),
    api<unknown>(`${path}/quizzes`),
  ]);
  return {
    sessions: scheduleSchema.parse(schedule).sessions,
    assignments: assignmentListSchema.parse(assignments).assignments,
    quizzes: quizListSchema.parse(quizzes).quizzes,
  };
}

export type ProgramDates = Awaited<ReturnType<typeof getProgramDates>>;

export async function joinWaitlist() {
  return waitlistSchema.parse(await api<unknown>('/coaching/waitlist', { method: 'POST' }));
}

/** "Add to calendar": a subscription with every class (a new link retires the old one). */
export async function getCalendarLinks() {
  return calendarLinksSchema.parse(await api<unknown>('/coaching/calendar', { method: 'POST' }));
}
