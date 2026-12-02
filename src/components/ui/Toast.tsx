import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

import { CheckIcon } from './icons';

export type ToastProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
};

/** Success notification card. Use through `useToast()`, which handles placement and timing. */
export function Toast({ title, description, className, ...props }: ToastProps) {
  return (
    <div
      className={cn(
        'pointer-events-auto flex items-center gap-4 rounded-lg bg-inverse px-5 py-4 shadow-raised',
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
    </div>
  );
}
