import { api } from '@/lib/api-client';

import { doneSchema, planItemSchema, planSchema } from './schemas';

// The signed-in member's plan (api() sends their token).

const ITEMS_PATH = '/plan/items';
const itemPath = (id: string) => `${ITEMS_PATH}/${encodeURIComponent(id)}`;

export async function getPlan() {
  return planSchema.parse(await api<unknown>('/plan'));
}

export type PlanBody = {
  reportId: string;
  itemId: string;
  /** ISO weekdays, 1 = Monday. */
  days: number[];
  /** "07:00", or null for no reminder. */
  remindAt: string | null;
  /** The last day, "YYYY-MM-DD", or until the next visit. */
  until: string;
  timeZone: string;
};

/**
 * Add a report's recommendation to the plan (C·A2). Adding it again replaces its schedule; the
 * same key twice adds it once. `400 until_in_past` if the last day has gone.
 */
export async function addPlanItem(body: PlanBody, idempotencyKey: string) {
  return planItemSchema.parse(
    await api<unknown>(ITEMS_PATH, { method: 'POST', body, idempotencyKey }),
  );
}

/** Undo (C·A3), or "Remove from my plan". */
export async function removePlanItem(id: string) {
  await api<unknown>(itemPath(id), { method: 'DELETE' });
}

/** Tick (or untick) a day in the last 7; `400 date_out_of_range` otherwise. */
export async function setPlanItemDone(id: string, date: string, done: boolean) {
  return doneSchema.parse(
    await api<unknown>(`${itemPath(id)}/done`, { method: 'POST', body: { date, done } }),
  );
}
