import { cn } from '@/lib/utils';

import { CheckIcon } from './icons';

export type StepperProps = {
  steps: readonly string[];
  /** The current step; earlier steps show as done. `steps.length` marks them all done. */
  currentIndex: number;
  /** Names the list for screen readers. */
  label?: string;
  className?: string;
};

/** Numbered steps joined by lines, on the navy header bar (P2 checkout). */
export function Stepper({ steps, currentIndex, label = 'Steps', className }: StepperProps) {
  return (
    <ol aria-label={label} className={cn('flex items-center gap-2', className)}>
      {steps.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isReached = isDone || isCurrent;
        return (
          <li
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            className="flex shrink-0 items-center gap-2"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  'h-0.5 w-8 rounded-full',
                  isReached ? 'bg-success-500' : 'bg-on-brand-muted',
                )}
              />
            )}
            <span
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-caption font-bold',
                isDone && 'bg-success-500 text-on-brand',
                isCurrent && 'bg-on-brand text-heading',
                !isReached && 'border border-on-brand-muted text-on-brand-muted',
              )}
            >
              {isDone ? <CheckIcon strokeWidth={3} className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(
                'text-body-md font-semibold whitespace-nowrap',
                isReached ? 'text-on-brand' : 'text-on-brand-muted',
              )}
            >
              {isDone && <span className="sr-only">Done: </span>}
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
