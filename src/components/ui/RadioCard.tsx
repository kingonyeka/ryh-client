import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type RadioCardProps = Omit<ComponentProps<'input'>, 'type' | 'children' | 'title'> & {
  title: ReactNode;
  description?: ReactNode;
  /** An icon tile or picture at the top left. */
  media?: ReactNode;
};

/**
 * A whole card that works as one native radio: click anywhere, arrow keys between cards. The
 * dot sits in the top right corner.
 */
export function RadioCard({ title, description, media, className, ...props }: RadioCardProps) {
  return (
    <label
      className={cn(
        'relative flex flex-col rounded-md border border-navy-500 bg-background p-5',
        'has-checked:border-heading has-checked:bg-surface has-checked:ring-1 has-checked:ring-heading',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
        className,
      )}
    >
      <input
        type="radio"
        className="peer absolute top-5 right-5 size-6 appearance-none rounded-full border border-slate-500 bg-background checked:border-navy-900 checked:bg-navy-900 focus-visible:outline-none"
        {...props}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-7 right-7 hidden size-2 rounded-full bg-background peer-checked:block"
      />
      {media}
      <span className={cn('pr-10 text-body text-foreground', media && 'mt-5 pr-0')}>{title}</span>
      {description && <span className="mt-1 text-body text-foreground">{description}</span>}
    </label>
  );
}
