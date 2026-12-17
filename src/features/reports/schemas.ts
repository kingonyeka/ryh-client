import { z } from 'zod';

// Reports after a consultation (references/api-reference.md → Reports after the call). Only
// published ones reach the member.

const reportBase = z.object({
  id: z.string(),
  bookingId: z.string(),
  visitName: z.string(),
  clinician: z.string(),
  visitDate: z.string(),
  publishedAt: z.string(),
});

/** GET /reports: newest first. */
export const reportListSchema = z.object({
  reports: z.array(reportBase.extend({ summary: z.string() })),
});

const reportContentSchema = z.object({
  summary: z.string(),
  whatWeFound: z.array(z.object({ title: z.string(), detail: z.string() })),
  plan: z.array(
    z.object({
      /** nutrition, activity, sleep, stress, medical or other */
      area: z.string(),
      title: z.string(),
      detail: z.string(),
    }),
  ),
  nextSteps: z.array(z.string()),
  /** What Dr. Dieter suggests buying next: a product slug, or "none". */
  recommendation: z.object({ offerSlug: z.string(), reason: z.string() }).nullish(),
  followUp: z.string().nullish(),
});

/** GET /reports/:id */
export const reportSchema = reportBase.extend({
  content: reportContentSchema,
  /** What Dr. Dieter suggests booking or doing next. */
  recommendations: z.array(
    z.object({
      /** program, course, follow_up, lab or custom */
      kind: z.string(),
      title: z.string(),
      detail: z.string(),
    }),
  ),
});

export type ReportSummary = z.infer<typeof reportListSchema>['reports'][number];
export type Report = z.infer<typeof reportSchema>;
