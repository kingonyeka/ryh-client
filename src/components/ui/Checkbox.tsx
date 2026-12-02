import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { CheckIcon } from './icons';

export type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'children'> & {
  label: ReactNode;
  /** Helper text under the checkbox. */
  hint?: ReactNode;
  /** Error message under the checkbox; also marks it invalid. */
  error?: string;
};

/**
 * Native checkbox drawn as a 24px box with a tick. The label carries a 44px-tall hit area
 * (design system "Choice controls") without making the row taller than drawn.
 */
export function Checkbox({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': describedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedByIds = [describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col', className)}>
      <label
        htmlFor={inputId}
        className="relative inline-flex cursor-pointer items-center gap-3 text-body-sm text-heading after:absolute after:inset-x-0 after:-inset-y-2.5 after:content-['']"
      >
        <span className="relative flex size-6 shrink-0 items-center justify-center">
          <input
            id={inputId}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedByIds}
            className={cn(
              'peer size-6 cursor-pointer appearance-none rounded-md border border-border-field bg-background',
              'checked:border-action-text checked:bg-action-text',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              'disabled:cursor-not-allowed disabled:bg-disabled',
              error && 'border-error-field',
            )}
            {...props}
          />
          <CheckIcon
            strokeWidth={2.5}
            className="pointer-events-none absolute size-4 text-background opacity-0 peer-checked:opacity-100"
          />
        </span>
        {label}
      </label>
      {hint && (
        <p id={hintId} className="mt-2 text-caption text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-2 text-caption text-error-field">
          {error}
        </p>
      )}
    </div>
  );
}
