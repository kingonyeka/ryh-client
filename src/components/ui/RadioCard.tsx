import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from './Radio';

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
        className={cn(RADIO_INPUT_CLASSES, 'absolute top-5 right-5 focus-visible:outline-none')}
        {...props}
      />
      <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-7 right-7')} />
      {media}
      <span className={cn('pr-10 text-body text-foreground', media && 'mt-5 pr-0')}>{title}</span>
      {description && <span className="mt-1 text-body text-foreground">{description}</span>}
    </label>
  );
}
