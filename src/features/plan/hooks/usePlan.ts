'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { REPORTS_QUERY_KEY } from '@/features/reports';

import { addPlanItem, getPlan, removePlanItem, setPlanItemDone, type PlanBody } from '../api';
import type { Plan } from '../schemas';

export const PLAN_QUERY_KEY = ['plan'] as const;

/** GET /plan: every item, and today's to-dos for Home. */
export function usePlan(isEnabled = true) {
  return useQuery({ queryKey: PLAN_QUERY_KEY, queryFn: getPlan, enabled: isEnabled });
}

/** The plan and the reports' "In your plan" both change when an item is added or removed. */
function useRefreshPlan() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: REPORTS_QUERY_KEY }),
    ]);
}

type AddInput = { body: PlanBody; idempotencyKey: string };

/** POST /plan/items. The dialog keeps one key per opening and reuses it on a retry. */
export function useAddPlanItem() {
  const refresh = useRefreshPlan();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: AddInput) => addPlanItem(body, idempotencyKey),
    onSuccess: refresh,
  });
}

export function useRemovePlanItem() {
  const refresh = useRefreshPlan();
  return useMutation({ mutationFn: removePlanItem, onSuccess: refresh });
}

type TickInput = { planItemId: string; date: string; done: boolean };

const withTick = (plan: Plan, { planItemId, date, done }: TickInput): Plan => ({
  ...plan,
  today: plan.today.map((todo) =>
    todo.planItemId === planItemId && todo.date === date ? { ...todo, done } : todo,
  ),
});

/** Tick a to-do on Home: it shows at once, and goes back if the save fails. */
export function useTickPlanTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ planItemId, date, done }: TickInput) => setPlanItemDone(planItemId, date, done),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: PLAN_QUERY_KEY });
      const before = queryClient.getQueryData<Plan>(PLAN_QUERY_KEY);
      if (before) queryClient.setQueryData(PLAN_QUERY_KEY, withTick(before, input));
      return { before };
    },
    onError: (_error, _input, context) => {
      if (context?.before) queryClient.setQueryData(PLAN_QUERY_KEY, context.before);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: PLAN_QUERY_KEY }),
  });
}
