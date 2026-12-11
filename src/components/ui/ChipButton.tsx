import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

type ChipButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  isSelected: boolean;
};

/** A filter chip: filled while selected, outlined otherwise. Announced as a toggle button. */
export function ChipButton({ isSelected, className, ...props }: ChipButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      className={cn(
        'inline-flex h-11 shrink-0 press items-center rounded-md border px-4 text-body-compact font-medium whitespace-nowrap',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        isSelected
          ? 'border-navy-900 bg-navy-900 text-on-brand'
          : 'border-border bg-background text-action-text hover:bg-action-hover active:bg-action-pressed',
        className,
      )}
      {...props}
    />
  );
}
