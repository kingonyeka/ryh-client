import { z } from 'zod';

import { planScheduleSchema } from '@/features/reports';

// The member's own plan (references/api-reference.md § My plan; shapes from the backend's
// plan.service.ts): recommendations from a report, on chosen days, with a daily reminder.

/** POST /plan/items, and each of GET /plan's items. */
export const planItemSchema = planScheduleSchema.extend({
  id: z.string(),
  reportId: z.string(),
  /** Its place in the report's plan ("0"). */
  itemId: z.string(),
  title: z.string(),
  area: z.string(),
  /** Days ticked, "YYYY-MM-DD". */
  doneDates: z.array(z.string()),
});

/** One of today's to-dos on Home. */
export const planTodoSchema = z.object({
  planItemId: z.string(),
  title: z.string(),
  area: z.string(),
  remindAt: z.string().nullable(),
  /** Today in the item's time zone, "YYYY-MM-DD". */
  date: z.string(),
  done: z.boolean(),
});

/** GET /plan */
export const planSchema = z.object({
  items: z.array(planItemSchema),
  /** Items whose last day has passed. */
  ended: z.array(planItemSchema),
  today: z.array(planTodoSchema),
});

/** POST /plan/items/:id/done */
export const doneSchema = z.object({ planItemId: z.string(), date: z.string(), done: z.boolean() });

export type PlanItem = z.infer<typeof planItemSchema>;
export type PlanTodo = z.infer<typeof planTodoSchema>;
export type Plan = z.infer<typeof planSchema>;
