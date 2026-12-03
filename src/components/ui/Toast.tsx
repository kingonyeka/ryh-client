import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

import { CheckIcon } from './icons';

export type ToastProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  /** A follow-up such as Undo: beside the text from `md`, below it on small screens (PF·01b). */
  action?: { label: string; onClick: () => void };
};

/** Success notification card. Use through `useToast()`, which handles placement and timing. */
export function Toast({ title, description, action, className, ...props }: ToastProps) {
  return (
    <div
      className={cn(
        'pointer-events-auto flex gap-4 rounded-lg bg-inverse px-5 py-4 shadow-raised',
        action ? 'flex-col items-start md:flex-row md:items-center' : 'items-center',
        className,
      )}
      {...props}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success-solid text-on-brand">
        <CheckIcon className="size-4" strokeWidth={2.5} />
      </span>
      <div>
        <p className="text-label font-bold text-on-brand">{title}</p>
        {description && <p className="mt-1 text-caption text-on-brand-muted">{description}</p>}
      </div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="shrink-0 rounded-md text-body font-bold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:ml-auto"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
