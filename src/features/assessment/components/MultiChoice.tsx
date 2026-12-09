import { Checkbox } from '@/components/ui/Checkbox';

import { toggleOption } from '../multi-choice';
import type { QuestionOption } from '../schemas';

type MultiChoiceProps = {
  labelledBy: string;
  options: readonly QuestionOption[];
  value: readonly string[];
  onChange: (value: string[]) => void;
};

/** Q3 "What have you tried before?": checkboxes in up to three columns (P2·04). */
export function MultiChoice({ labelledBy, options, value, onChange }: MultiChoiceProps) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="grid gap-x-4 gap-y-6 pt-2 pb-4 @sm:grid-cols-2 @xl:grid-cols-3 @xl:gap-y-9"
    >
      {options.map((option) => (
        <Checkbox
          key={option.value}
          label={option.label}
          checked={value.includes(option.value)}
          onChange={(event) =>
            onChange(toggleOption(options, value, option.value, event.target.checked))
          }
        />
      ))}
    </div>
  );
}

/** "3 selected" between Back and Continue. */
export function SelectedCount({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <p className="inline-flex h-7 items-center rounded-md bg-accent-subtle px-2 text-caption font-medium text-orange-700">
      {count} selected
    </p>
  );
}
