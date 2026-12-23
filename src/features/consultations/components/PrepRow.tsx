import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/Badge';
import { CheckIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

type PrepRowProps = {
  title: string;
  detail?: string;
  isDone: boolean;
  /** "Done", "Uploaded" */
  doneLabel?: string;
  /** Check-ins: a real checkbox. Everything else ticks itself, so it shows a mark. */
  onTick?: (done: boolean) => void;
  /** The button on the right: Log a reading, Upload results, Log weight, Answer (or Change). */
  action?: ReactNode;
};

const BOX = 'flex size-6 shrink-0 items-center justify-center rounded-md border';

/** One row of C·A4's "Before your visit". */
export function PrepRow({
  title,
  detail,
  isDone,
  doneLabel = 'Done',
  onTick,
  action,
}: PrepRowProps) {
  const text = (
    <span className="min-w-0 flex-1">
      <span className={cn('block text-body', isDone ? 'text-muted' : 'font-semibold text-heading')}>
        {title}
      </span>
      {detail && <span className="mt-0.5 block text-caption text-muted">{detail}</span>}
    </span>
  );

  return (
    <li className="flex flex-col gap-3 border-t border-border py-4 sm:flex-row sm:items-center sm:gap-6">
      {onTick ? (
        <label className="flex min-w-0 flex-1 items-center gap-4">
          <span className="relative flex size-6 shrink-0">
            <input
              type="checkbox"
              checked={isDone}
              onChange={(event) => onTick(event.target.checked)}
              className="peer size-6 appearance-none rounded-md border border-border-field bg-background checked:border-action-text checked:bg-action-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            />
            <CheckIcon
              aria-hidden="true"
              className="pointer-events-none absolute inset-1 hidden size-4 text-on-brand peer-checked:block"
            />
          </span>
          {text}
        </label>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span
            className={cn(
              BOX,
              isDone ? 'border-action-text bg-action-text text-on-brand' : 'border-border-field',
            )}
          >
            {isDone && <CheckIcon className="size-4" />}
            <span className="sr-only">{isDone ? 'Done:' : 'To do:'}</span>
          </span>
          {text}
        </div>
      )}
      {(isDone || action) && (
        <div className="flex shrink-0 items-center gap-3 pl-10 sm:pl-0">
          {isDone && (
            <Badge tone="success" className="py-1.5">
              {doneLabel}
            </Badge>
          )}
          {action}
        </div>
      )}
    </li>
  );
}
