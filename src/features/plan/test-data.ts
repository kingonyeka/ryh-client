// Test-only plan items shaped like GET /v1/plan and POST /v1/plan/items (the backend's
// plan.service.ts). No real patient data.
import type { Plan, PlanItem, PlanTodo } from './schemas';

/** "Lights out by 10:30 PM" every day at 7:00 AM, for two weeks from Thu 24 Dec. */
export function makePlanItem(overrides: Partial<PlanItem> = {}): PlanItem {
  const id = overrides.id ?? 'plan-1';
  return {
    id,
    planItemId: id,
    reportId: 'rep-1',
    itemId: '2',
    title: 'Lights out by 10:30 PM',
    area: 'sleep',
    days: [1, 2, 3, 4, 5, 6, 7],
    everyDay: true,
    remindAt: '07:00',
    timeZone: 'America/New_York',
    startsOn: '2026-12-24',
    until: '2027-01-07',
    doneDates: [],
    ...overrides,
  };
}

export function makePlanTodo(overrides: Partial<PlanTodo> = {}): PlanTodo {
  return {
    planItemId: 'plan-1',
    title: 'Lights out by 10:30 PM',
    area: 'sleep',
    remindAt: '07:00',
    date: '2026-12-24',
    done: false,
    ...overrides,
  };
}

export function makePlan(today: PlanTodo[] = [makePlanTodo()]): Plan {
  return { items: [makePlanItem()], ended: [], today };
}
