import { z } from 'zod';

// Courses and certificates (references/api-reference.md → Courses and certificates, checked
// against ryh-api's apps/video course.service.ts).

/** self_paced, short or mini */
const courseKindSchema = z.string();

const courseProgressSchema = z.object({
  percent: z.number(),
  completedLessons: z.number(),
  totalLessons: z.number(),
  minutesLeft: z.number().optional(),
  /** Where "Continue" goes; null once every lesson is done. */
  nextLessonId: z.string().nullish(),
  finished: z.boolean().optional(),
});

export const certificateSchema = z.object({
  id: z.string(),
  /** "RYH-CR-1001" (a course) or "RYH-MR-1001" (the program) */
  number: z.string(),
  /** course, or program (the 12-Week Metabolic Reset) */
  kind: z.string(),
  /** The course's id, or the program enrolment's. */
  refId: z.string().optional(),
  title: z.string(),
  fullName: z.string(),
  /** "has completed all 12 weeks of…" */
  summary: z.string(),
  /** "46 lessons · 12 quizzes · 12 assignments" */
  achievements: z.string(),
  tags: z.array(z.string()),
  signedBy: z.string(),
  signerTitle: z.string(),
  completedAt: z.string(),
  /** false once revoked. */
  valid: z.boolean().optional(),
  /** CT·05: when and why it was withdrawn. */
  revokedAt: z.string().nullish(),
  revokeReason: z.string().nullish(),
  /** Anyone with this link can check it ("Copy link", "Share"). */
  verifyUrl: z.string().optional(),
  linkedInUrl: z.string().optional(),
});

/** One course as the list shows it (GET /courses), and the start of the course page. */
export const courseCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullish(),
  kind: courseKindSchema,
  /** free or premium */
  tier: z.string(),
  thumbnailUrl: z.string().nullish(),
  includedWithProgram: z.boolean(),
  modules: z.number(),
  lessons: z.number(),
  minutes: z.number(),
  freePreviews: z.number(),
  hasTranscripts: z.boolean(),
  /** Premium courses: the commerce product to buy (`kind: course`, `refId` = the slug). */
  purchase: z.object({ kind: z.string(), refId: z.string() }).nullish(),
  hasAccess: z.boolean().optional(),
  /** null when signed out. */
  progress: courseProgressSchema.nullish(),
});

export const courseListSchema = z.object({
  courses: z.array(courseCardSchema),
  /** Explore's filter counts (Learn v2). */
  counts: z
    .object({
      all: z.number(),
      includedWithProgram: z.number(),
      self_paced: z.number(),
      short: z.number(),
      mini: z.number(),
    })
    .optional(),
});

/** GET /courses/mine: one of the member's courses, with how far they are. */
const myCourseSchema = courseCardSchema.extend({
  progress: courseProgressSchema,
  lastActivityAt: z.string().nullish(),
  certificate: certificateSchema.nullish(),
  /** program ("Included with your program"), purchase or grant. */
  accessSource: z.string().nullish(),
  /** "Completed 20 Dec 2026" (completed courses). */
  completedAt: z.string().nullish(),
  /** False shows "Rate the course". */
  rated: z.boolean().optional(),
});

const lessonHeaderSchema = z.object({
  id: z.string(),
  /** "6.2" */
  number: z.string(),
  title: z.string(),
  /** video or reading */
  kind: z.string(),
  minutes: z.number(),
  module: z.object({ id: z.string(), number: z.number(), title: z.string() }).optional(),
});

/** GET /courses/mine: the lesson to carry on with, and the member's courses by state. */
export const myCoursesSchema = z.object({
  /** null when nothing is in progress. */
  continue: z
    .object({
      course: z.object({
        id: z.string(),
        slug: z.string(),
        title: z.string(),
        thumbnailUrl: z.string().nullish(),
      }),
      lesson: lessonHeaderSchema,
      progress: courseProgressSchema,
    })
    .nullable(),
  inProgress: z.array(myCourseSchema),
  completed: z.array(myCourseSchema),
  notStarted: z.array(myCourseSchema),
  /** The tabs' badges (Learn v2). */
  counts: z
    .object({ inProgress: z.number(), completed: z.number(), notStarted: z.number() })
    .optional(),
  streakDays: z.number().optional(),
  /** Monday to Sunday (UTC), a dot on the days they learned. */
  thisWeek: z
    .object({
      days: z.array(z.object({ date: z.string(), active: z.boolean(), today: z.boolean() })),
      lessons: z.number(),
      minutes: z.number(),
      learnedToday: z.boolean(),
    })
    .optional(),
  certificatesEarned: z.number().optional(),
  /** A course finished in the last 7 days, else null. */
  justCompleted: z
    .object({
      course: z.object({ id: z.string(), slug: z.string(), title: z.string() }),
      certificate: z.object({ id: z.string(), number: z.string() }).nullable(),
      /** The next course in progress, else one not started. */
      upNext: z
        .object({ id: z.string(), slug: z.string(), title: z.string(), lessonsLeft: z.number() })
        .nullable(),
      /** Older API versions leave it out: offer "Rate the course" rather than fail the page. */
      rated: z.boolean().default(false),
    })
    .nullish(),
});

const outlineLessonSchema = z.object({
  id: z.string(),
  number: z.string(),
  title: z.string(),
  kind: z.string(),
  minutes: z.number(),
  freePreview: z.boolean(),
  locked: z.boolean(),
  completed: z.boolean(),
});

/** GET /courses/:slug: the course page. */
export const courseDetailSchema = courseCardSchema.extend({
  description: z.string().nullish(),
  learnPoints: z.array(z.string()),
  tags: z.array(z.string()),
  includes: z.object({
    lessons: z.number(),
    videoLessons: z.number(),
    readingLessons: z.number(),
    hasTranscripts: z.boolean(),
    workbook: z.boolean(),
    certificate: z.boolean(),
  }),
  /** source: purchase, grant or program ("Included with coaching"). */
  access: z.object({ hasAccess: z.boolean(), source: z.string().nullable() }),
  modules: z.array(
    z.object({
      id: z.string(),
      number: z.number(),
      title: z.string(),
      minutes: z.number(),
      freePreviews: z.number(),
      completedLessons: z.number(),
      lessons: z.array(outlineLessonSchema),
    }),
  ),
  progress: courseProgressSchema.extend({ streakDays: z.number().optional() }).nullable(),
  certificate: certificateSchema.nullable(),
});

const lessonLinkSchema = z.object({ id: z.string(), title: z.string(), locked: z.boolean() });

/**
 * A video's real watching time (references/api-reference.md → Lessons): skipping ahead, 2x speed
 * and pauses add nothing. "Mark as watched" stays off until `canMarkWatched`.
 */
export const watchSchema = z.object({
  watchedSeconds: z.number(),
  requiredSeconds: z.number(),
  remainingSeconds: z.number(),
  canMarkWatched: z.boolean(),
});

/** GET /courses/:slug/lessons/:id: the lesson player (L·A5, L·A6), or a reading. */
export const lessonSchema = z.object({
  course: z.object({ id: z.string(), slug: z.string(), title: z.string() }).optional(),
  lesson: lessonHeaderSchema,
  freePreview: z.boolean(),
  /** The reading itself, or the video's "Overview" (Markdown). */
  body: z.string().nullish(),
  /** null for reading lessons. `startAt`: where they stopped. */
  player: z
    .object({
      embedUrl: z.string(),
      startAt: z.number(),
      durationSeconds: z.number().nullish(),
    })
    .nullable(),
  completed: z.boolean().optional(),
  /** Video lessons only. */
  watch: watchSchema.nullish(),
  previous: lessonLinkSchema.nullish(),
  next: lessonLinkSchema.nullish(),
  /** How many of each the tabs have. */
  tabs: z
    .object({ transcriptLines: z.number(), resources: z.number(), notes: z.number() })
    .optional(),
  /** False when signed out: progress isn't saved. */
  saveProgress: z.boolean().optional(),
});

/**
 * PUT …/progress: only real playing time counts; once the whole video has been watched it's done by
 * itself. The last lesson brings the certificate.
 */
export const progressResultSchema = z.object({
  positionSeconds: z.number(),
  completed: z.boolean(),
  watch: watchSchema.nullish(),
  certificate: certificateSchema.nullish(),
});

/** POST …/complete: "Mark as watched · Next". */
export const completeResultSchema = z.object({
  completed: z.boolean(),
  nextLessonId: z.string().nullish(),
  certificate: certificateSchema.nullish(),
});

export const noteSchema = z.object({
  id: z.string(),
  lessonId: z.string(),
  lessonTitle: z.string().nullish(),
  /** The moment in the video; null for readings. */
  atSeconds: z.number().nullish(),
  /** "2:14" */
  at: z.string().nullish(),
  body: z.string(),
  createdAt: z.string(),
});

export const noteListSchema = z.object({ notes: z.array(noteSchema) });

export const transcriptSchema = z.object({
  language: z.string(),
  lines: z.array(z.object({ at: z.number(), time: z.string(), text: z.string() })),
});

const fileSchema = z.object({
  id: z.string(),
  name: z.string(),
  bytes: z.number(),
  contentType: z.string().nullish(),
  /** A download link that expires. */
  url: z.string(),
});

export const resourceListSchema = z.object({ resources: z.array(fileSchema) });
export const workbookSchema = fileSchema;

/** GET /certificates, newest first. */
export const certificateListSchema = z.object({ certificates: z.array(certificateSchema) });

export type CourseCard = z.infer<typeof courseCardSchema>;
export type MyCourse = z.infer<typeof myCourseSchema>;
export type MyCourses = z.infer<typeof myCoursesSchema>;
export type ContinueLesson = NonNullable<MyCourses['continue']>;
export type JustCompleted = NonNullable<MyCourses['justCompleted']>;
export type ThisWeek = NonNullable<MyCourses['thisWeek']>;
export type CourseDetail = z.infer<typeof courseDetailSchema>;
export type OutlineLesson = z.infer<typeof outlineLessonSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Watch = z.infer<typeof watchSchema>;
export type Note = z.infer<typeof noteSchema>;
export type Transcript = z.infer<typeof transcriptSchema>;
export type Resource = z.infer<typeof fileSchema>;
export type Certificate = z.infer<typeof certificateSchema>;
