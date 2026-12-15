import { Badge } from '@/components/ui/Badge';
import { CheckIcon } from '@/components/ui/icons';
import type { WeekTask } from '@/features/enrollment';
import { cn } from '@/lib/utils';

import { taskDetail } from '../../home-copy';

const TITLE_ID = 'this-week-title';

/**
 * D·01b "Today & this week": the program's tasks. They tick themselves as the member watches,
 * attends and submits, so these are marks, not checkboxes.
 */
export function ThisWeekList({ tasks, now }: { tasks: readonly WeekTask[]; now: Date }) {
  const done = tasks.filter((task) => task.done).length;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="min-w-0 rounded-lg border border-border bg-background p-5 md:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={TITLE_ID} className="text-subheading text-heading">
            Today &amp; this week
          </h2>
          <p className="mt-1 text-caption text-muted">Everything from your program, in one list</p>
        </div>
        <Badge tone="success" className="rounded-full px-3 py-1 font-semibold">
          {done} of {tasks.length} done
        </Badge>
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        {tasks.map((task) => (
          <li
            key={task.kind}
            className={cn(
              'flex min-h-15 items-center gap-3 rounded-lg border px-3 py-2',
              task.done ? 'border-transparent bg-surface' : 'border-border',
            )}
          >
            <span
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-md border',
                task.done
                  ? 'border-success-solid bg-success-solid text-on-brand'
                  : 'border-slate-500',
              )}
            >
              {task.done && <CheckIcon className="size-4" />}
              <span className="sr-only">{task.done ? 'Done:' : 'To do:'}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn('block text-label', task.done ? 'text-muted' : 'text-foreground')}
              >
                {task.title}
              </span>
              <span className="block text-caption text-muted">{taskDetail(task, now)}</span>
            </span>
            <Badge tone="info" className="hidden rounded-full px-2 py-1 sm:inline-flex">
              Coaching
            </Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}
