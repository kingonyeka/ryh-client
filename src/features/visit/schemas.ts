import { z } from 'zod';

// The visit itself (references/api-reference.md → The visit: waiting room, call).

/** GET /bookings/:id/visit, and the answer to checking in. */
export const visitRoomSchema = z.object({
  reference: z.string().nullish(),
  /** scheduled → waiting → admitted → in_progress → completed; or no_show, missed. */
  state: z.string(),
  startsAt: z.string(),
  checkInFrom: z.string(),
  canCheckIn: z.boolean(),
  checkedInAt: z.string().nullable(),
  /** Dr. Dieter let them in: the room can be joined. */
  admitted: z.boolean(),
  clinician: z.object({
    name: z.string(),
    /** He has opened the room. */
    inRoom: z.boolean(),
    runningLateMinutes: z.number().nullable(),
  }),
  /** Dr. Dieter's switch: the call is, or will be, recorded. */
  recording: z.boolean(),
  /** Points from the intake, when he chose to show them. */
  sharedNotes: z.array(z.string()).nullable(),
});

/** POST /bookings/:id/visit/join. `fake` is a test room without video (staging, local). */
export const joinSchema = z.object({
  provider: z.string(),
  roomUrl: z.string(),
  token: z.string(),
});

export const visitQuestionSchema = z.object({
  id: z.string(),
  /** patient or clinician */
  askedBy: z.string(),
  /** text, or scale ("1" to "5") */
  kind: z.string(),
  prompt: z.string(),
  answer: z.string().nullable(),
  /** Answered by the patient, or marked answered by Dr. Dieter. */
  answeredAt: z.string().nullable(),
});

export const visitQuestionsSchema = z.object({ questions: z.array(visitQuestionSchema) });

export type VisitRoom = z.infer<typeof visitRoomSchema>;
export type JoinDetails = z.infer<typeof joinSchema>;
export type VisitQuestion = z.infer<typeof visitQuestionSchema>;
