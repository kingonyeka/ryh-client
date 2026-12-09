import { ClockIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { QuestionOption } from '../schemas';

// Shown before anything is picked (not designed; user: no stop is pre-selected).
const NOTHING_PICKED = 'Tap how often';
const PERCENT = 100;
// The track starts and ends at the middle of the first and last column.
const HALF_COLUMN = PERCENT / 2;

type ScaleChoiceProps = {
  name: string;
  labelledBy: string;
  options: readonly QuestionOption[];
  /** The chosen option's value as a number, or null. */
  value: number | null;
  onChange: (value: number) => void;
};

function stopClasses(index: number, chosenIndex: number) {
  if (index === chosenIndex) return 'size-8 border-8 border-navy-900';
  if (chosenIndex >= 0 && index < chosenIndex) return 'size-4 border-2 border-navy-900';
  return 'size-4 border-2 border-slate-300';
}

/**
 * Q5 (P2·06): a 1–5 scale drawn as a slider. Each stop is a native radio (user), so arrow keys
 * move it and screen readers hear "Often, 4 of 5". On narrow cards only the end labels show;
 * the card above names the current choice.
 */
export function ScaleChoice({ name, labelledBy, options, value, onChange }: ScaleChoiceProps) {
  const chosenIndex = options.findIndex((option) => Number(option.value) === value);
  const chosen = options[chosenIndex];
  const lastIndex = options.length - 1;
  const fill = lastIndex > 0 && chosenIndex > 0 ? (chosenIndex / lastIndex) * PERCENT : 0;

  return (
    <div>
      <div className="flex items-center gap-4 rounded-md border border-navy-500 bg-background px-5 py-6 @lg:gap-8 @lg:py-7 @lg:pr-6 @lg:pl-10">
        <ClockIcon className="size-7 shrink-0 text-orange-600" />
        <div aria-live="polite" className="min-w-0 flex-1">
          <p className="text-h3 text-heading">{chosen?.label ?? NOTHING_PICKED}</p>
          {chosen?.description && (
            <p className="text-body-compact text-foreground">{chosen.description}</p>
          )}
        </div>
        <p className="shrink-0 text-body text-muted">
          <span className="text-h2 text-orange-600">{chosen ? chosenIndex + 1 : '–'}</span> /{' '}
          {options.length}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        className="relative mt-7 grid"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {/* The track runs between the first and last stop's centres. */}
        <div
          aria-hidden="true"
          className="absolute top-3.5 h-1 rounded-full bg-slate-200"
          style={{
            left: `${HALF_COLUMN / options.length}%`,
            right: `${HALF_COLUMN / options.length}%`,
          }}
        >
          <div className="h-full rounded-full bg-navy-900" style={{ width: `${fill}%` }} />
        </div>

        {options.map((option, index) => {
          const isChosen = index === chosenIndex;
          const isEnd = index === 0 || index === lastIndex;
          return (
            <label key={option.value} className="relative flex flex-col items-center">
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={isChosen}
                onChange={() => onChange(Number(option.value))}
                className="peer sr-only"
              />
              <span className="flex size-8 items-center justify-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
                <span
                  className={cn('rounded-full bg-background', stopClasses(index, chosenIndex))}
                />
              </span>
              {/* The margin sits on a wrapper: not-sr-only resets margins on the label itself. */}
              <span className="mt-3 text-center">
                <span
                  className={cn(
                    'text-body-sm @lg:text-body',
                    isChosen ? 'font-semibold text-orange-700' : 'text-muted',
                    !isEnd && 'sr-only @sm:not-sr-only',
                  )}
                >
                  {option.label}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
