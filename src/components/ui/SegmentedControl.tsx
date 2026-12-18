import { cn } from '@/lib/utils';

export type SegmentedOption<V extends string> = { value: V; label: string };

const TONES = {
  soft: {
    track: 'bg-slate-100',
    option: 'border-transparent peer-checked:border-heading peer-checked:bg-background',
  },
  solid: {
    track: 'border border-border bg-background',
    option: 'border-transparent peer-checked:bg-brand-deep peer-checked:text-on-brand',
  },
} as const;

export type SegmentedControlProps<V extends string> = {
  name: string;
  options: readonly SegmentedOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** id of the visible text that names the control. */
  labelledBy: string;
  /** `soft` (grey track, white choice) or `solid` (white box, navy choice: Learn's filters). */
  tone?: keyof typeof TONES;
  className?: string;
};

/** A small switch between a few choices, built from native radios (arrow keys move it). */
export function SegmentedControl<V extends string>({
  name,
  options,
  value,
  onChange,
  labelledBy,
  tone = 'soft',
  className,
}: SegmentedControlProps<V>) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className={cn('inline-flex rounded-md p-1', TONES[tone].track, className)}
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
          <span
            className={cn(
              'flex h-9 press cursor-pointer items-center rounded-md border px-4 text-body font-semibold whitespace-nowrap text-heading peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
              TONES[tone].option,
            )}
          >
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
