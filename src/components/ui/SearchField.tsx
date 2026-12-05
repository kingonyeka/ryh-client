import { useId, type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { SearchIcon } from './icons';

type SearchFieldProps = Omit<ComponentProps<'input'>, 'type' | 'children'> & {
  /** Read out to screen readers; the field itself shows only its placeholder. */
  label: string;
  inputClassName?: string;
};

/** A compact search box with a magnifier, for filtering a list on the page. */
export function SearchField({ label, id, className, inputClassName, ...props }: SearchFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <SearchIcon className="pointer-events-none absolute inset-y-0 left-4 my-auto size-5 text-action-text" />
      <input
        id={inputId}
        type="search"
        className={cn(
          'h-10 w-full rounded-md border border-border bg-background pr-4 pl-11 text-body-compact text-action-text placeholder:text-subtle',
          'focus:border-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
          inputClassName,
        )}
        {...props}
      />
    </div>
  );
}
