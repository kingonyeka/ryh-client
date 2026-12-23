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

/** A recommendation the member added to their plan (C·A1 "In your plan", C·A2's settings). */
export const planScheduleSchema = z.object({
  planItemId: z.string(),
  /** ISO weekdays: 1 = Monday … 7 = Sunday. */
  days: z.array(z.number()),
  everyDay: z.boolean(),
  /** "07:00", or null for no reminder. */
  remindAt: z.string().nullable(),
  timeZone: z.string(),
  /** "YYYY-MM-DD" */
  startsOn: z.string(),
  /** "YYYY-MM-DD" (the last day), or null: open-ended. */
  until: z.string().nullable(),
});

const reportContentSchema = z.object({
  summary: z.string(),
  whatWeFound: z.array(z.object({ title: z.string(), detail: z.string() })),
  plan: z.array(
    z.object({
      /** Its place in the report ("0"), sent back to add it to the plan. */
      id: z.string().optional(),
      /** nutrition, activity, sleep, stress, medical or other */
      area: z.string(),
      title: z.string(),
      detail: z.string(),
      /** "For how long" suggested in weeks (2). */
      suggestedWeeks: z.number().optional(),
      inPlan: planScheduleSchema.nullish(),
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
export type ReportPlanItem = Report['content']['plan'][number];
export type PlanSchedule = z.infer<typeof planScheduleSchema>;
