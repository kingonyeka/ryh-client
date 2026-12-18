import { AlertTriangleIcon, CheckIcon, SpinnerIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/** `stopped`: checking has ended without an answer (the page says why). */
export type StepState = 'done' | 'active' | 'next' | 'stopped';

const LABELS: Record<StepState, string> = {
  done: 'Done',
  active: 'In progress',
  next: 'Next',
  stopped: 'Not confirmed',
};

/** 13b: what happens after paying, one row per step. */
export function PaymentSteps({ steps }: { steps: { label: string; state: StepState }[] }) {
  return (
    <ol className="overflow-hidden rounded-md border border-border">
      {steps.map(({ label, state }) => (
        <li
          key={label}
          aria-current={state === 'active' ? 'step' : undefined}
          className={cn(
            'flex items-center gap-4 border-t border-border px-5 py-4 first:border-t-0',
            state === 'active' && 'bg-orange-50',
          )}
        >
          {state === 'done' && (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-500 text-on-primary">
              <CheckIcon className="size-4" />
            </span>
          )}
          {state === 'active' && (
            <SpinnerIcon className="size-6 shrink-0 animate-spin text-primary motion-reduce:animate-none" />
          )}
          {state === 'next' && (
            <span className="size-6 shrink-0 rounded-full border-2 border-slate-300" />
          )}
          {state === 'stopped' && (
            <AlertTriangleIcon className="size-6 shrink-0 text-warning-800" />
          )}
          <p
            className={cn(
              'min-w-0 flex-1 text-body-md',
              state === 'next' ? 'text-muted' : 'font-semibold text-heading',
            )}
          >
            {label}
          </p>
          <span
            className={cn(
              'shrink-0 text-caption font-semibold',
              state === 'done' && 'text-success-800',
              state === 'active' && 'text-orange-700',
              state === 'next' && 'text-muted',
              state === 'stopped' && 'text-warning-800',
            )}
          >
            {LABELS[state]}
          </span>
        </li>
      ))}
    </ol>
  );
}
