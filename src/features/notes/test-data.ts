// Test-only notes shaped like GET /notes, GET /coaching/notes and GET /courses/:slug/notes
// (references/api-reference.md and the backend's my-notes and class notes services). No real
// patient data.
import type { ClassNotes, MyNotes } from './schemas';

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const NOTES_COURSE = 'complete-metabolic-reset-course';

export type RawCourseNote = {
  id: string;
  lessonId: string;
  lessonTitle: string;
  atSeconds: number | null;
  at: string | null;
  body: string;
  createdAt: string;
};

export type NotesStore = {
  mine: MyNotes;
  classes: ClassNotes;
  /** The notes of the course above. */
  course: RawCourseNote[];
};

/** MN·01: five notes from a course, three from a consultation, two from a class. */
export function notesStore(now: Date): NotesStore {
  const ago = (days: number, minutes = 0) =>
    new Date(now.getTime() - days * DAY_MS - minutes * MINUTE_MS).toISOString();
  const courseNote = (
    id: string,
    seconds: number | null,
    body: string,
    createdAt: string,
  ): RawCourseNote => ({
    id,
    lessonId: 'lesson-62',
    lessonTitle: 'The 10-minute walk after meals',
    atSeconds: seconds,
    at:
      seconds === null
        ? null
        : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
    body,
    createdAt,
  });
  const visitAt = ago(4);
  const visitNote = (id: string, body: string, when: string, createdAt: string) => ({
    id,
    bookingId: 'bk-past',
    body,
    when,
    createdAt,
    updatedAt: createdAt,
  });
  const classAt = ago(6);
  const classNote = (id: string, at: number | null, atLabel: string | null, body: string) => ({
    id,
    at,
    atLabel,
    body,
    createdAt: ago(6, -30),
    updatedAt: ago(6, -30),
  });

  return {
    course: [
      courseNote('c-1', 42, 'Walk within 30 minutes of finishing dinner, not later.', ago(0, 5)),
      courseNote('c-2', 125, 'Try it after my largest meal for 5 days.', ago(0, 10)),
      courseNote('c-3', 258, 'Stop eating 3 hours before bed.', ago(5)),
      courseNote('c-4', null, 'Ask about shoes for walking.', ago(8)),
      courseNote('c-5', 300, 'Walking counts as movement.', ago(9)),
    ],
    mine: {
      consultations: [
        {
          bookingId: 'bk-past',
          title: 'Fit Consultation with Dr. Dieter',
          startsAt: visitAt,
          minutes: 45,
          reportId: 'rep-1',
          notes: [
            visitNote('v-3', 'Next time: ask about sleep.', 'after_call', ago(3)),
            visitNote('v-2', 'Keep the after-meal walk.', 'during_call', ago(4, -20)),
            visitNote('v-1', 'Repeat the A1c blood test in 8 weeks.', 'during_call', ago(4, -10)),
          ],
        },
      ],
      personal: [],
    },
    classes: {
      classes: [
        {
          sessionId: 'ses-6',
          week: 6,
          title: 'Sleep and stress',
          startsAt: classAt,
          replayReady: true,
          notes: [
            classNote('k-1', 2050, '34:10', 'Box breathing: in for 4, hold for 4.'),
            classNote('k-2', null, null, 'Phone out of the bedroom by 9:30 PM.'),
          ],
        },
      ],
    },
  };
}

export const NO_NOTES: NotesStore = {
  course: [],
  mine: { consultations: [], personal: [] },
  classes: { classes: [] },
};

/** The three lists as the API answers them (`count`, `counts` and `about` are left to it). */
export function notesAnswers(store: NotesStore): Record<string, unknown> {
  return {
    '/notes': store.mine,
    '/coaching/notes': store.classes,
    [`/courses/${NOTES_COURSE}/notes`]: { notes: store.course },
  };
}
