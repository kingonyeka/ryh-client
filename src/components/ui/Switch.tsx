import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export type SwitchProps = Omit<ComponentProps<'button'>, 'onChange' | 'role' | 'children'> & {
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  /** Shown on, but can't be turned off (e.g. a required email). Stays focusable and announced. */
  isLocked?: boolean;
};

/** On/off control (NT·02). A button with role="switch", so it's named and announced as one. */
export function Switch({
  isChecked,
  onChange,
  isLocked = false,
  className,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-disabled={isLocked || undefined}
      onClick={() => {
        if (!isLocked) onChange(!isChecked);
      }}
      className={cn(
        'group flex h-6 w-10 shrink-0 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        isLocked ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative h-5.5 w-10 rounded-full border motion-safe:transition-colors',
          isChecked ? 'border-brand-deep bg-brand-deep' : 'border-subtle bg-background',
        )}
      >
        <span
          className={cn(
            'absolute top-1/2 left-0.5 size-4 -translate-y-1/2 rounded-full motion-safe:transition-transform',
            isChecked ? 'translate-x-4.5 bg-background' : 'bg-muted',
          )}
        />
      </span>
    </button>
  );
}
