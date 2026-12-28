import { z } from 'zod';

// Shapes from the backend's my-notes and class notes services (references/api-reference.md §
// "My notes" and "Weekly habits, badges and class notes"). Course notes are in learning.

const myNoteSchema = z.object({
  id: z.string(),
  bookingId: z.string().nullable(),
  body: z.string(),
  /** during_call (also anything written before it) or after_call; null for "Just for me". */
  when: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/** GET /notes: consultation notes and "Just for me", newest first. */
export const myNotesSchema = z.object({
  consultations: z.array(
    z.object({
      bookingId: z.string(),
      title: z.string(),
      startsAt: z.string(),
      minutes: z.number(),
      /** The published report, for "Read summary". */
      reportId: z.string().nullable(),
      notes: z.array(myNoteSchema),
    }),
  ),
  personal: z.array(myNoteSchema),
});

/** GET /coaching/notes: every class with notes. */
export const classNotesSchema = z.object({
  classes: z.array(
    z.object({
      sessionId: z.string(),
      /** 0 is the welcome call. */
      week: z.number(),
      title: z.string(),
      startsAt: z.string(),
      replayReady: z.boolean(),
      notes: z.array(
        z.object({
          id: z.string(),
          /** Seconds into the recording. */
          at: z.number().nullable(),
          atLabel: z.string().nullable(),
          body: z.string(),
          createdAt: z.string(),
          updatedAt: z.string(),
        }),
      ),
    }),
  ),
});

export type MyNotes = z.infer<typeof myNotesSchema>;
export type ClassNotes = z.infer<typeof classNotesSchema>;
