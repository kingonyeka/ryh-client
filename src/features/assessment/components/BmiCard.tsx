'use client';

import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FigureIcon, InfoIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { isHealthyBmi } from '../body';
import { HEALTHY_BMI_LABEL } from '../content';

// Copy approved by the user (not designed).
const BMI_EXPLAINED =
  "Body mass index (BMI) compares your weight with your height: weight in kilograms divided by height in metres squared. It's a quick screening number, not a diagnosis. It can't tell muscle from fat or show where weight sits, so Dr. Dieter looks at it alongside your waist, blood tests and history.";

/** P2·03: the BMI from what's typed, with "What's BMI?". Green in the healthy range (user). */
export function BmiCard({ bmi }: { bmi: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const isHealthy = isHealthyBmi(bmi);

  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 rounded-lg px-5 py-4 @lg:flex-row @lg:items-center',
        isHealthy ? 'bg-success-subtle' : 'bg-slate-200',
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-background text-heading">
        <FigureIcon className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p
          aria-live="polite"
          className={cn(
            'text-body-lg font-bold',
            isHealthy ? 'text-success-strong' : 'text-heading',
          )}
        >
          Your BMI is {bmi}
          {isHealthy && <span className="sr-only">, {HEALTHY_BMI_LABEL}</span>}
        </p>
        <p className="text-body-sm text-foreground">
          Calculated as you type. It&apos;s one number among many — Dr. Dieter looks at the whole
          picture.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-7 shrink-0 items-center gap-2 rounded-md bg-background px-3 text-caption font-bold text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <InfoIcon className="size-4" />
        What&apos;s BMI?
      </button>

      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} labelledBy={titleId}>
        <div className="px-6 pt-8 pb-8 md:px-10">
          <h2 id={titleId} className="text-h3 text-heading">
            What&apos;s BMI?
          </h2>
          <p className="mt-3 text-body text-foreground">{BMI_EXPLAINED}</p>
          <Button size="md" className="mt-6 w-full px-8 md:w-auto" onClick={() => setIsOpen(false)}>
            Got it
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
