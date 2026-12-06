import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { CONTROL_CLASSES, CONTROL_ERROR_CLASSES, describedByIds } from './field-parts';
import { ChevronDownIcon } from './icons';

export type SelectOption = { value: string; label: string };

type SelectFieldProps = Omit<ComponentProps<'select'>, 'children'> & {
  label: string;
  options: readonly SelectOption[];
  /** Shown while nothing is chosen; not selectable again. */
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
  labelClassName?: string;
  selectClassName?: string;
};

/** A native select drawn like TextField, with a chevron. */
export function SelectField({
  label,
  options,
  placeholder,
  hint,
  error,
  id,
  className,
  labelClassName,
  selectClassName,
  'aria-describedby': describedBy,
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const ids = describedByIds(selectId, { hint, error, describedBy });

  return (
    <div className={cn('flex flex-col', className)}>
      <label htmlFor={selectId} className={cn('text-body font-bold text-heading', labelClassName)}>
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          className={cn(
            CONTROL_CLASSES,
            'h-12 appearance-none pr-12',
            error && CONTROL_ERROR_CLASSES,
            selectClassName,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute inset-y-0 right-4 my-auto size-6 text-action-text" />
      </div>
      {hint && (
        <p id={ids.hintId} className="mt-2 text-caption text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={ids.errorId} className="mt-2 text-caption text-error-field">
          {error}
        </p>
      )}
    </div>
  );
}
