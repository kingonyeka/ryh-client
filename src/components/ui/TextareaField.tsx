import { useId, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { CONTROL_CLASSES, CONTROL_ERROR_CLASSES, describedByIds } from './field-parts';

type TextareaFieldProps = Omit<ComponentProps<'textarea'>, 'children'> & {
  label: string;
  hint?: ReactNode;
  error?: string;
  labelClassName?: string;
  textareaClassName?: string;
};

/** A multi-line text field drawn like TextField. */
export function TextareaField({
  label,
  hint,
  error,
  id,
  className,
  labelClassName,
  textareaClassName,
  'aria-describedby': describedBy,
  ...props
}: TextareaFieldProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const ids = describedByIds(textareaId, { hint, error, describedBy });

  return (
    <div className={cn('flex flex-col', className)}>
      <label
        htmlFor={textareaId}
        className={cn('text-body font-bold text-heading', labelClassName)}
      >
        {label}
      </label>
      <textarea
        id={textareaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(
          CONTROL_CLASSES,
          'mt-2 min-h-26 resize-y py-3',
          error && CONTROL_ERROR_CLASSES,
          textareaClassName,
        )}
        {...props}
      />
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
