import { z } from 'zod';

// Courses and certificates (references/api-reference.md → Courses and certificates).

const courseProgressSchema = z.object({
  percent: z.number(),
  completedLessons: z.number(),
  totalLessons: z.number(),
});

const courseSchema = z.object({ id: z.string(), slug: z.string(), title: z.string() });

/** GET /courses/mine: the lesson to carry on with, and the member's courses by state. */
export const myCoursesSchema = z.object({
  /** null when nothing is in progress. */
  continue: z
    .object({
      course: courseSchema,
      lesson: z.object({
        id: z.string(),
        /** "6.2" */
        number: z.string(),
        title: z.string(),
        /** video or reading */
        kind: z.string(),
        minutes: z.number(),
      }),
      progress: courseProgressSchema,
    })
    .nullable(),
  inProgress: z.array(courseSchema),
  completed: z.array(courseSchema),
  notStarted: z.array(courseSchema),
});

export const certificateSchema = z.object({
  id: z.string(),
  /** "RYH-MR-1001" */
  number: z.string(),
  /** course, or program (the 12-Week Metabolic Reset) */
  kind: z.string(),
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
});

/** GET /certificates, newest first. */
export const certificateListSchema = z.object({ certificates: z.array(certificateSchema) });

export type MyCourses = z.infer<typeof myCoursesSchema>;
export type ContinueLesson = NonNullable<MyCourses['continue']>;
export type Certificate = z.infer<typeof certificateSchema>;
