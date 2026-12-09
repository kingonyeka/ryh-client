import { CheckIcon, HeartPulseIcon, SpinnerIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { cn } from '@/lib/utils';

import { ANALYSING_STEPS } from '../hooks/useAnalysingSteps';

const PERCENT = 100;

type AnalysingProps = {
  /** Steps finished so far (0–3). */
  doneSteps: number;
  /** Signed-in members are greeted by name. */
  firstName?: string;
  /** Answers being scored, once known. */
  answeredCount?: number;
};

function stepLabel(index: number, answeredCount?: number) {
  if (index === 0 && answeredCount !== undefined) {
    return `Scoring your ${answeredCount} ${answeredCount === 1 ? 'answer' : 'answers'}`;
  }
  return ANALYSING_STEPS[index];
}

/** P2·09b: shown while the answers are scored and the profile loads. */
export function Analysing({ doneSteps, firstName, answeredCount }: AnalysingProps) {
  const total = ANALYSING_STEPS.length;
  const percent = Math.round((doneSteps / total) * PERCENT);

  return (
    <div className="px-6 pt-8 pb-16 md:px-8 md:pt-28">
      <div className="mx-auto max-w-120 md:text-center">
        <ScoreRing
          value={doneSteps}
          max={total}
          thickness={10}
          className="size-40 md:mx-auto"
          trackClassName="text-navy-100"
        >
          <span className="flex size-28 items-center justify-center rounded-full bg-background text-navy-900">
            <HeartPulseIcon className="size-10" />
          </span>
        </ScoreRing>

        <p className="mt-8 text-overline text-orange-700 uppercase md:mt-12">
          {firstName ? `Almost there, ${firstName}` : 'Almost there'}
        </p>
      </div>
      <div className="mx-auto max-w-200 md:text-center">
        <h1 className="mt-4 text-h2 text-heading md:text-tagline">
          Building your Metabolic-Weight Profile
        </h1>
        <p className="mt-4 text-body-lg text-muted md:mx-auto md:max-w-130">
          We&apos;re scoring your answers and matching them to the right next step. This takes a few
          seconds.
        </p>
      </div>

      <div className="mx-auto max-w-120">
        <ol aria-label="Progress" className="mt-8 flex flex-col gap-3 md:mt-10">
          {ANALYSING_STEPS.map((step, index) => {
            const isDone = index < doneSteps;
            const isWorking = index === doneSteps;
            return (
              <li
                key={step}
                aria-current={isWorking ? 'step' : undefined}
                className={cn(
                  'flex min-h-14 items-center gap-4 rounded-md border px-4 py-3',
                  isWorking ? 'border-primary bg-orange-50' : 'border-border bg-background',
                )}
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-bold',
                    isDone && 'bg-success-50 text-success-500',
                    isWorking && 'bg-background text-primary',
                    !isDone && !isWorking && 'bg-slate-100 text-heading',
                  )}
                >
                  {isDone ? (
                    <CheckIcon strokeWidth={2.5} className="size-4" />
                  ) : isWorking ? (
                    <SpinnerIcon className="size-4" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 text-left text-body-lg',
                    isWorking ? 'font-bold text-heading' : 'text-muted',
                  )}
                >
                  {stepLabel(index, answeredCount)}
                </span>
                <span
                  className={cn(
                    'shrink-0 text-caption font-bold',
                    isDone && 'text-success-800',
                    isWorking && 'text-orange-700',
                    !isDone && !isWorking && 'text-heading',
                  )}
                >
                  {isDone ? 'Done' : isWorking ? 'Working…' : 'Next'}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 md:mt-10">
          <div className="flex items-center justify-between gap-4">
            <p className="text-body-md font-bold text-heading">Analysing</p>
            <p className="text-body-compact text-muted">{percent}%</p>
          </div>
          <ProgressBar
            value={doneSteps}
            max={total}
            label="Analysing your answers"
            valueText={`${percent}%`}
            className="mt-3 h-2"
            fillClassName="bg-navy-900"
          />
        </div>

        <p className="mt-10 text-caption text-muted md:mt-12 md:text-center">
          Your answers are private. Only you and your care team can see them.
        </p>
      </div>
    </div>
  );
}
