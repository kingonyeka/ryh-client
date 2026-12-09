import { cn } from '@/lib/utils';

export type SegmentedOption<V extends string> = { value: V; label: string };

export type SegmentedControlProps<V extends string> = {
  name: string;
  options: readonly SegmentedOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** id of the visible text that names the control. */
  labelledBy: string;
  className?: string;
};

/** A small switch between a few choices, built from native radios (arrow keys move it). */
export function SegmentedControl<V extends string>({
  name,
  options,
  value,
  onChange,
  labelledBy,
  className,
}: SegmentedControlProps<V>) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className={cn('inline-flex rounded-md bg-slate-100 p-1', className)}
    >
      {options.map((option) => (
        <label key={option.value} className="relative">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="peer sr-only"
          />
          <span className="flex h-9 items-center rounded-md border border-transparent px-4 text-body font-semibold text-heading peer-checked:border-heading peer-checked:bg-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
