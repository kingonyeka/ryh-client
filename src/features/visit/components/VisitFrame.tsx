import type { ReactNode } from 'react';

import { ClockIcon } from '@/components/ui/icons';
import { PageEntrance } from '@/components/ui/PageEntrance';
import { Stepper } from '@/components/ui/Stepper';
import { HeaderBar, HelpLink } from '@/features/checkout';
import { formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

export const VISIT_STEPS = ['Notes & consent', 'Camera & mic', 'Waiting room'] as const;

type VisitFrameProps = {
  /** Index in VISIT_STEPS; none on pages outside the steps. */
  step?: number;
  /** Shown in the middle instead of the steps (P2·31, RV·01–05). */
  title?: ReactNode;
  startsAt?: string;
  /** A band under the header, such as "running late". */
  banner?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** P2·23–25 and P2·31: the navy header with the steps, and the page under it. */
export function VisitFrame({
  step,
  title,
  startsAt,
  banner,
  className,
  children,
}: VisitFrameProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <HeaderBar
        centre={
          step !== undefined ? (
            <Stepper
              steps={VISIT_STEPS}
              currentIndex={step}
              label="Before your call"
              className="hidden lg:flex"
            />
          ) : (
            title && (
              <p className="hidden text-body font-semibold text-on-brand md:block">{title}</p>
            )
          )
        }
        end={
          <>
            {startsAt && (
              <p className="hidden h-8 items-center gap-2 rounded-md border border-on-brand/40 px-3 text-body-sm font-semibold whitespace-nowrap text-on-brand md:flex">
                <ClockIcon className="size-4 text-primary" />
                Starts {formatTime(startsAt)}
              </p>
            )}
            <HelpLink className="flex" />
          </>
        }
      />
      {banner}
      <PageEntrance className="flex flex-1 flex-col">
        <main className="flex-1 px-6 pt-8 pb-12 md:px-8 md:pt-12">
          <div className={cn('mx-auto w-full max-w-240', className)}>{children}</div>
        </main>
      </PageEntrance>
    </div>
  );
}

/** "Step 2 of 3 · about 30 seconds" */
export function StepChip({ step, note }: { step: number; note?: string }) {
  return (
    <p className="inline-flex rounded-md bg-navy-100 px-3 py-1.5 text-body-sm font-semibold text-heading">
      Step {step + 1} of {VISIT_STEPS.length}
      {note && ` · ${note}`}
    </p>
  );
}
