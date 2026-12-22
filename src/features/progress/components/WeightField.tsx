'use client';

import { useId, type ReactNode, type Ref } from 'react';

import { CONTROL_ERROR_CLASSES, describedByIds } from '@/components/ui/field-parts';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { cn } from '@/lib/utils';

import { WEIGHT_UNITS, type WeightUnit } from '../units';

const UNIT_OPTIONS = WEIGHT_UNITS.map((value) => ({ value, label: value }));

type WeightFieldProps = {
  value: string;
  onChange: (value: string) => void;
  unit: WeightUnit;
  onUnitChange: (unit: WeightUnit) => void;
  /** The line under it: how it compares, or when it was logged. */
  hint?: ReactNode;
  error?: string;
  /** Drawn red while the quick check asks about it (WJ·03). */
  isFlagged?: boolean;
  inputRef?: Ref<HTMLInputElement>;
};

/** WJ·02's weight box: the number, its unit, and the kg / lb switch inside the same field. */
export function WeightField({
  value,
  onChange,
  unit,
  onUnitChange,
  hint,
  error,
  isFlagged = false,
  inputRef,
}: WeightFieldProps) {
  const id = useId();
  const unitLabelId = `${id}-unit`;
  const ids = describedByIds(id, { hint: error ? undefined : hint, error });

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="sr-only">
        Weight in {unit}
      </label>
      <div
        className={cn(
          'flex h-14 items-center gap-3 rounded-md border border-border-field bg-background pr-2 pl-4',
          'focus-within:border-border-focus focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus',
          (error || isFlagged) && CONTROL_ERROR_CLASSES,
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="e.g. 98.6"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error || isFlagged ? true : undefined}
          aria-describedby={ids.describedBy}
          className="min-w-0 flex-1 bg-transparent text-base text-heading outline-none placeholder:text-muted"
        />
        <span aria-hidden="true" className="text-body text-muted">
          {unit}
        </span>
        <span id={unitLabelId} className="sr-only">
          Unit
        </span>
        <SegmentedControl
          name={`${id}-units`}
          options={UNIT_OPTIONS}
          value={unit}
          onChange={onUnitChange}
          labelledBy={unitLabelId}
          tone="solid"
          className="p-0.5 [&_span]:h-9"
        />
      </div>
      {hint && !error && (
        <div id={ids.hintId} className="mt-2">
          {hint}
        </div>
      )}
      {error && (
        <p id={ids.errorId} className="mt-2 text-caption text-error-field">
          {error}
        </p>
      )}
    </div>
  );
}
