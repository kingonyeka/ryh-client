/** Where a note was written: the page's tabs, and `personal` for "Just for me". */
export type NoteSource = 'courses' | 'consultations' | 'classes' | 'personal';

/** One note, whichever of the three services keeps it. */
export type MyNote = {
  id: string;
  source: NoteSource;
  groupId: string;
  body: string;
  createdAt: string;
  /** Course notes don't say when they were edited. */
  updatedAt?: string;
  /** The lesson, consultation or class, in a few words. */
  place: string;
  /** The moment in a video that can be opened there now. */
  moment?: { label: string; seconds: number; href: string };
  /** Consultation notes: when it was written. */
  when?: 'before' | 'during' | 'after';
  /** The day of the class it's about. */
  classAt?: string;
  /** Course notes: the course, whose list has to be refreshed after a change. */
  slug?: string;
  /** The lesson or recording it's from, when there's one to open. */
  pageHref?: string;
};

/** A course, consultation or class, and the notes from it. */
export type NoteGroup = {
  id: string;
  source: NoteSource;
  title: string;
  notes: MyNote[];
  /** Consultations and classes: when it starts. */
  startsAt?: string;
  minutes?: number;
  /** Classes: "Week 6: Sleep and stress". */
  place?: string;
  reportId?: string;
  link?: { label: string; href: string };
};

export type NoteOrder = 'newest' | 'oldest';

/** What a new note is about. */
export type NoteTarget =
  | { kind: 'lesson'; slug: string; lessonId: string }
  | { kind: 'consultation'; bookingId: string }
  /** `at`: seconds into the recording. */
  | { kind: 'class'; sessionId: string; at?: number }
  | { kind: 'personal' };

export type NoteKind = NoteTarget['kind'];

/** What notes can be written during: a consultation, or a class and its recording. */
export type SessionTarget = Extract<NoteTarget, { kind: 'consultation' | 'class' }>;
