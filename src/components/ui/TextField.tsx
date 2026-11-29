import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type TextFieldProps = Omit<ComponentProps<'input'>, 'children'> & {
  label: string;
  /** Helper text under the field. */
  hint?: ReactNode;
  /** Error message shown under the field; also marks the input invalid. */
  error?: string;
  /** Decorative icon inside the field, on the left. */
  leadingIcon?: ReactNode;
  /** Interactive control inside the field, on the right (e.g. a show-password button). */
  trailingAction?: ReactNode;
  labelClassName?: string;
  hintClassName?: string;
  inputClassName?: string;
};

export function TextField({
  label,
  hint,
  error,
  leadingIcon,
  trailingAction,
  id,
  className,
  labelClassName,
  hintClassName,
  inputClassName,
  'aria-describedby': describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedByIds = [describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col', className)}>
      <label htmlFor={inputId} className={cn('text-body font-bold text-ink-600', labelClassName)}>
        {label}
      </label>
      <div className="relative mt-2">
        {leadingIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-ink-600">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedByIds}
          className={cn(
            'h-12 w-full rounded-md border border-slate-200 bg-background px-4 text-base text-ink-600 placeholder:text-slate-600',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
            leadingIcon && 'pl-12',
            trailingAction && 'pr-12',
            error && 'border-error-700',
            inputClassName,
          )}
          {...props}
        />
        {trailingAction && (
          <span className="absolute inset-y-0 right-1 flex items-center">{trailingAction}</span>
        )}
      </div>
      {hint && (
        <p id={hintId} className={cn('mt-2 text-caption text-slate-600', hintClassName)}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-2 text-caption text-error-700">
          {error}
        </p>
      )}
    </div>
  );
}
