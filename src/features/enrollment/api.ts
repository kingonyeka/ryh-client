import { z } from 'zod';

import { api } from '@/lib/api-client';

import {
  assignmentDetailSchema,
  assignmentListSchema,
  calendarLinksSchema,
  classJoinSchema,
  classLobbySchema,
  classTranscriptSchema,
  coachingMeSchema,
  cohortListSchema,
  cohortSchema,
  enrolmentSchema,
  holdSchema,
  programFileSchema,
  quizAnswerSchema,
  quizAttemptSchema,
  quizListSchema,
  replayListSchema,
  replayPlaySchema,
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

/** Cohorts that haven't started; the earliest open one is the one people join. */
export async function getCohorts() {
  return cohortListSchema.parse(await api<unknown>('/coaching/cohorts')).cohorts;
}

/** "Before you start": the health questions and the member's latest answers. */
export async function getScreening() {
  return screeningSchema.parse(await api<unknown>('/coaching/screening'));
}

/**
 * Sends every answer (true = "yes"). A "yes" is flagged for the care team and never blocks. Sex
 * is only asked on the page and never sent (the API wouldn't keep it). No Idempotency-Key: the API
 * takes one only on checkout, and a repeat simply records newer answers.
 */
export async function submitScreening(answers: Record<string, boolean>) {
  return screeningResultSchema.parse(
    await api<unknown>('/coaching/screening', { method: 'POST', body: { answers } }),
  );
}

/** Continue on S3: holds a place for 15 minutes (a new hold replaces the old one). */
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

const assignmentPath = (id: string, week: number) =>
  `${enrolmentPath(id)}/assignments/${encodeURIComponent(String(week))}`;

/** MT·08 / MT·09: the instructions, and their draft, submission or feedback. */
export async function getAssignment(id: string, week: number) {
  return assignmentDetailSchema.parse(await api<unknown>(assignmentPath(id, week)));
}

/** "Save draft" (also as they type): only the answers sent change. */
export async function saveAssignment(id: string, week: number, answers: Record<string, string>) {
  return assignmentDetailSchema.parse(
    await api<unknown>(assignmentPath(id, week), { method: 'PUT', body: { answers } }),
  );
}

/** "Attach your log": a PDF, JPG or PNG up to 10 MB, five at most. */
export async function uploadAssignmentFile(
  id: string,
  week: number,
  file: File,
  idempotencyKey: string,
) {
  const form = new FormData();
  form.append('file', file);
  return programFileSchema.parse(
    await api<unknown>(`${assignmentPath(id, week)}/files`, {
      method: 'POST',
      body: form,
      idempotencyKey,
    }),
  );
}

export async function removeAssignmentFile(id: string, week: number, fileId: string) {
  await api<void>(`${assignmentPath(id, week)}/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
  });
}

/** "Submit assignment": `400 answers_missing` names the empty questions. */
export async function submitAssignment(id: string, week: number) {
  return assignmentDetailSchema.parse(
    await api<unknown>(`${assignmentPath(id, week)}/submit`, { method: 'POST' }),
  );
}

/** "Start quiz", or carry on with the attempt they saved and left. */
export async function startQuiz(id: string, week: number, idempotencyKey: string) {
  return quizAttemptSchema.parse(
    await api<unknown>(
      `${enrolmentPath(id)}/quizzes/${encodeURIComponent(String(week))}/attempts`,
      { method: 'POST', idempotencyKey },
    ),
  );
}

const attemptPath = (attemptId: string) =>
  `/coaching/quiz-attempts/${encodeURIComponent(attemptId)}`;

/** An attempt, with its result once submitted ("Review answers"). */
export async function getQuizAttempt(attemptId: string) {
  return quizAttemptSchema.parse(await api<unknown>(attemptPath(attemptId)));
}

/** A choice (an option key) or, for a short-answer question, what they typed. */
export type QuizAnswer = { option: string } | { text: string };

/** Saves one answer ("answers save as you go"). `409 time_up` once the time limit has passed. */
export async function answerQuiz(attemptId: string, questionKey: string, answer: QuizAnswer) {
  return quizAnswerSchema.parse(
    await api<unknown>(`${attemptPath(attemptId)}/answers`, {
      method: 'PUT',
      body: { questionKey, ...answer },
    }),
  );
}

/** "Finish quiz": the score and every answer reviewed. */
export async function submitQuiz(attemptId: string) {
  return quizAttemptSchema.parse(
    await api<unknown>(`${attemptPath(attemptId)}/submit`, { method: 'POST' }),
  );
}

const sessionPath = (id: string) => `/coaching/sessions/${encodeURIComponent(id)}`;

/** The class lobby (MT·05): the class, the coach, who's in, and whether they came. */
export async function getClass(sessionId: string) {
  return classLobbySchema.parse(await api<unknown>(sessionPath(sessionId)));
}

/** "Join class": `409 class_not_open` (`joinOpensAt`), `class_over`, `class_cancelled`. */
export async function joinClass(sessionId: string, name: string) {
  return classJoinSchema.parse(
    await api<unknown>(`${sessionPath(sessionId)}/join`, { method: 'POST', body: { name } }),
  );
}

/** "How useful was tonight's class?" 1–5, after joining (`409 not_attended`). */
export async function rateClass(sessionId: string, rating: number) {
  await api<unknown>(`${sessionPath(sessionId)}/rating`, { method: 'PUT', body: { rating } });
}

/** "Watch replay": `409 replay_not_ready`, `replay_expired`. */
export async function playReplay(sessionId: string) {
  return replayPlaySchema.parse(
    await api<unknown>(`${sessionPath(sessionId)}/replay`, { method: 'POST' }),
  );
}

/** Where they are in the replay, every ~15 s. */
export async function saveReplayProgress(sessionId: string, positionSeconds: number) {
  await api<unknown>(`${sessionPath(sessionId)}/replay/progress`, {
    method: 'PUT',
    body: { positionSeconds },
  });
}

/** The class transcript (`404 transcript_not_found`). */
export async function getClassTranscript(sessionId: string) {
  return classTranscriptSchema.parse(await api<unknown>(`${sessionPath(sessionId)}/transcript`));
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

/** "Sync calendar": a subscription with every class, deadline and quiz; always the same link. */
export async function getCalendarLinks() {
  return calendarLinksSchema.parse(await api<unknown>('/coaching/calendar', { method: 'POST' }));
}
