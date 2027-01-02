import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { CheckIcon } from './icons';

export type ToastProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  /** Instead of the green tick, for news rather than something that worked. */
  icon?: ReactNode;
  /** A follow-up such as Undo: beside the text from `md`, below it on small screens (PF·01b). */
  action?: { label: string; onClick: () => void };
  /** A second follow-up after `action`, in white (C·A3: "View my plan" then Undo). */
  secondaryAction?: { label: string; onClick: () => void };
  /** A thin bar along the bottom counting down the time left; it holds while `isPaused`. */
  progress?: { durationMs: number; isPaused: boolean };
};

const ACTION_CLASSES =
  'rounded-md text-body font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** Success notification card. Use through `useToast()`, which handles placement and timing. */
export function Toast({
  title,
  description,
  icon,
  action,
  secondaryAction,
  progress,
  className,
  ...props
}: ToastProps) {
  return (
    <div
      className={cn(
        'pointer-events-auto relative flex gap-4 overflow-hidden rounded-lg bg-inverse px-5 py-4 shadow-raised',
        action ? 'flex-col items-start md:flex-row md:items-center' : 'items-center',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full',
          icon ? 'bg-primary text-on-primary' : 'bg-success-solid text-on-brand',
        )}
      >
        {icon ?? <CheckIcon className="size-4" strokeWidth={2.5} />}
      </span>
      <div>
        <p className="text-label font-bold text-on-brand">{title}</p>
        {description && <p className="mt-1 text-caption text-on-brand-muted">{description}</p>}
      </div>
      {action && (
        <div className="flex shrink-0 items-center gap-5 md:ml-auto">
          <button
            type="button"
            onClick={action.onClick}
            className={cn(ACTION_CLASSES, 'text-primary')}
          >
            {action.label}
          </button>
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className={cn(ACTION_CLASSES, 'text-on-brand')}
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
      {progress && (
        // Decorative; hidden for reduced motion (the timer itself still runs).
        <span
          aria-hidden="true"
          data-testid="toast-progress"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-progress bg-on-brand/40 motion-reduce:hidden"
          style={{
            animationDuration: `${progress.durationMs}ms`,
            animationDirection: 'reverse',
            animationPlayState: progress.isPaused ? 'paused' : 'running',
          }}
        />
      )}
    </div>
  );
}
