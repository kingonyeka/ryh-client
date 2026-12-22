'use client';

import { useEffect, useRef } from 'react';

import { Badge } from '@/components/ui/Badge';
import { CheckIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { usePlan, useTickPlanTodo } from '../hooks/usePlan';
import { TODAY_ID } from '../links';
import { formatReminder } from '../schedule';
import type { PlanTodo } from '../schemas';

const TITLE_ID = 'today-plan-title';

/** Today's to-dos from the plan, and a way to tick them (Home). */
export function usePlanTodos() {
  const plan = usePlan();
  const tick = useTickPlanTodo();
  return {
    todos: plan.data?.today ?? [],
    isTickError: tick.isError,
    onTick: (todo: PlanTodo, done: boolean) =>
      tick.mutate({ planItemId: todo.planItemId, date: todo.date, done }),
  };
}

/** "View my plan" lands on Home before its lists have loaded, so scroll once they're there. */
export function useScrollToToday(isReady: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isReady && window.location.hash === `#${TODAY_ID}`) {
      ref.current?.scrollIntoView({ block: 'start' });
    }
  }, [isReady]);
  return ref;
}

type PlanTodoItemsProps = {
  todos: readonly PlanTodo[];
  onTick: (todo: PlanTodo, done: boolean) => void;
};

/** One row per to-do, drawn like the program's rows but with a real checkbox. */
export function PlanTodoItems({ todos, onTick }: PlanTodoItemsProps) {
  return todos.map((todo) => (
    <li key={todo.planItemId}>
      <label
        className={cn(
          'flex min-h-15 items-center gap-3 rounded-lg border px-3 py-2 hover:bg-action-hover',
          todo.done ? 'border-transparent bg-surface' : 'border-border',
        )}
      >
        <span className="relative flex size-5 shrink-0">
          <input
            type="checkbox"
            checked={todo.done}
            onChange={(event) => onTick(todo, event.target.checked)}
            className="peer size-5 appearance-none rounded-md border border-slate-500 checked:border-success-solid checked:bg-success-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
          <CheckIcon
            aria-hidden="true"
            className="pointer-events-none absolute inset-0.5 hidden size-4 text-on-brand peer-checked:block"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn('block text-label', todo.done ? 'text-muted' : 'text-foreground')}>
            {todo.title}
          </span>
          <span className="block text-caption text-muted">
            {todo.remindAt ? `Your plan · ${formatReminder(todo.remindAt)}` : 'Your plan'}
          </span>
        </span>
        <Badge tone="accent" className="hidden rounded-full px-2 py-1 sm:inline-flex">
          Plan
        </Badge>
      </label>
    </li>
  ));
}

export function TickError() {
  return (
    <p role="alert" className="mt-3 text-body-sm text-error-700">
      That tick didn&apos;t save. Please try again.
    </p>
  );
}

/** Home's "Today" for members without the program's list: the plan's to-dos, when there are some. */
export function TodayPlanCard({ className }: { className?: string }) {
  const { todos, isTickError, onTick } = usePlanTodos();
  const ref = useScrollToToday(todos.length > 0);
  if (todos.length === 0) return null;
  const done = todos.filter((todo) => todo.done).length;

  return (
    <section
      ref={ref}
      id={TODAY_ID}
      aria-labelledby={TITLE_ID}
      className={cn(
        'scroll-mt-24 rounded-lg border border-border bg-background p-5 md:p-6',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={TITLE_ID} className="text-subheading text-heading">
            Today
          </h2>
          <p className="mt-1 text-caption text-muted">From your plan with Dr. Dieter</p>
        </div>
        <Badge tone="success" className="rounded-full px-3 py-1 font-semibold">
          {done} of {todos.length} done
        </Badge>
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        <PlanTodoItems todos={todos} onTick={onTick} />
      </ul>
      {isTickError && <TickError />}
    </section>
  );
}
