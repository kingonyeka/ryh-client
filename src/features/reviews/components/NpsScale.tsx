import { useId } from 'react';

import { cn } from '@/lib/utils';

import { MAX_SCORE } from '../draft';

type NpsScaleProps = {
  score: number | null;
  onChange: (score: number) => void;
  labelledBy: string;
};

/** RV·02's 0–10: native radios drawn as squares; six to a row on phones, all eleven from `sm`. */
export function NpsScale({ score, onChange, labelledBy }: NpsScaleProps) {
  const name = useId();
  const hintId = useId();
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={hintId}
        className="grid grid-cols-6 gap-2 sm:grid-cols-11"
      >
        {Array.from({ length: MAX_SCORE + 1 }, (_, value) => (
          <label key={value} className="relative">
            <input
              type="radio"
              name={name}
              value={value}
              checked={score === value}
              onChange={() => onChange(value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex h-12 press items-center justify-center rounded-md border text-body font-semibold',
                'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
                score === value
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border-field bg-background text-heading hover:bg-action-hover',
              )}
            >
              {value}
            </span>
          </label>
        ))}
      </div>
      <p id={hintId} className="mt-2 flex justify-between text-caption text-muted">
        <span>0 · Not likely</span>
        <span>10 · Extremely likely</span>
      </p>
    </div>
  );
}
