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
  /** A unit shown at the right edge of the field (e.g. "cm"); read out with the field. */
  suffix?: string;
  labelClassName?: string;
  hintClassName?: string;
  errorClassName?: string;
  inputClassName?: string;
};

export function TextField({
  label,
  hint,
  error,
  leadingIcon,
  trailingAction,
  suffix,
  id,
  className,
  labelClassName,
  hintClassName,
  errorClassName,
  inputClassName,
  'aria-describedby': describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const suffixId = suffix ? `${inputId}-suffix` : undefined;
  const describedByIds =
    [describedBy, suffixId, hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col', className)}>
      <label
        htmlFor={inputId}
        className={cn(
          'text-body font-bold text-heading',
          props.disabled && 'text-muted',
          labelClassName,
        )}
      >
        {label}
      </label>
      <div className="relative mt-2">
        {leadingIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedByIds}
          className={cn(
            'h-12 w-full rounded-md border border-border-field bg-background px-4 text-base text-heading placeholder:text-muted',
            'focus:border-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
            'disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-disabled',
            leadingIcon && 'pl-12',
            (trailingAction || suffix) && 'pr-12',
            error && 'border-error-field focus:border-error-field',
            inputClassName,
          )}
          {...props}
        />
        {suffix && (
          <span
            id={suffixId}
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-base text-muted"
          >
            {suffix}
          </span>
        )}
        {trailingAction && (
          <span className="absolute inset-y-0 right-1 flex items-center">{trailingAction}</span>
        )}
      </div>
      {hint && (
        <p id={hintId} className={cn('mt-2 text-caption text-muted', hintClassName)}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={cn('mt-2 text-caption text-error-field', errorClassName)}>
          {error}
        </p>
      )}
    </div>
  );
}
