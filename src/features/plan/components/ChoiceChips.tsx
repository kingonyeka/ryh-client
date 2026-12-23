import { useId } from 'react';

import { cn } from '@/lib/utils';

type Choice = { value: string; label: string; ariaLabel?: string };

type ChoiceChipsProps = {
  legend: string;
  choices: readonly Choice[];
  /** One choice (radios), or any number (checkboxes, e.g. the days). */
  type?: 'radio' | 'checkbox';
  selected: readonly string[];
  onToggle: (value: string) => void;
  /** Hidden legend (the days under "Pick days", named by the group). */
  isLegendHidden?: boolean;
  chipClassName?: string;
  className?: string;
};

/**
 * C·A2's chips: native radios or checkboxes drawn as chips, so arrow keys, Space and screen
 * readers work as usual. Selected: orange-50 with a primary border.
 */
export function ChoiceChips({
  legend,
  choices,
  type = 'radio',
  selected,
  onToggle,
  isLegendHidden = false,
  chipClassName,
  className,
}: ChoiceChipsProps) {
  const name = useId();
  return (
    <fieldset className={className}>
      <legend className={cn('text-body font-bold text-heading', isLegendHidden && 'sr-only')}>
        {legend}
      </legend>
      <div className={cn('flex flex-wrap gap-2', !isLegendHidden && 'mt-2')}>
        {choices.map(({ value, label, ariaLabel }) => (
          <label key={value} className="relative">
            <input
              type={type}
              name={name}
              value={value}
              checked={selected.includes(value)}
              onChange={() => onToggle(value)}
              aria-label={ariaLabel}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex h-10 press items-center rounded-md border border-border-field bg-background px-4 text-body text-heading',
                'peer-checked:border-primary peer-checked:bg-orange-50 peer-checked:font-semibold peer-checked:text-orange-700 hover:bg-action-hover',
                'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
                chipClassName,
              )}
            >
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
