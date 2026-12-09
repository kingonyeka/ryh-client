import { cn } from '@/lib/utils';

const PERCENT = 100;

export type ProgressBarProps = {
  value: number;
  max: number;
  /** Names the bar for screen readers, e.g. "Assessment progress". */
  label: string;
  /** Read out instead of a bare percentage, e.g. "Question 3 of 6". */
  valueText?: string;
  className?: string;
};

/** A thin bar filling left to right. */
export function ProgressBar({ value, max, label, valueText, className }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(PERCENT, Math.max(0, (value / max) * PERCENT)) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={cn('h-1.5 overflow-hidden rounded-full bg-slate-200', className)}
    >
      <div
        className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
