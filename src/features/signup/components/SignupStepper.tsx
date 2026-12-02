'use client';

import { useSelectedLayoutSegment } from 'next/navigation';

import { cn } from '@/lib/utils';

import { SIGNUP_STEPS, STEP_INDEX_BY_SEGMENT } from '../constants';

type SignupStepperProps = {
  /** id of the visible text that names the list. */
  labelledBy: string;
};

export function SignupStepper({ labelledBy }: SignupStepperProps) {
  const segment = useSelectedLayoutSegment();
  const activeIndex = segment ? (STEP_INDEX_BY_SEGMENT[segment] ?? 0) : 0;

  return (
    <ol aria-labelledby={labelledBy} className="-mx-4 flex flex-col gap-4">
      {SIGNUP_STEPS.map((step, index) => {
        const isActive = index === activeIndex;
        return (
          <li
            key={step.number}
            aria-current={isActive ? 'step' : undefined}
            className={cn(
              'flex min-h-20 items-baseline rounded-lg px-4 py-3',
              isActive && 'bg-brand-raised',
            )}
          >
            <span
              className={cn(
                'w-12 shrink-0 text-label font-bold',
                isActive ? 'text-primary' : 'text-on-brand-muted',
              )}
            >
              {step.number}
            </span>
            <span className="flex flex-col">
              <span className="text-base font-bold text-on-brand">{step.title}</span>
              <span className="mt-1 text-caption text-on-brand-muted">{step.description}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
