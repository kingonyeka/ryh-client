import { ClockIcon } from '@/components/ui/icons';
import { formatShortCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

type HoldChipProps = {
  /** Seconds left on the hold; null once it has ended. */
  secondsLeft: number | null;
  /** "Held ·" on 12, "Time held" on 13. */
  label: string;
  className?: string;
};

/** The held time's countdown chip (12, 13, 50); "Hold ended" once it runs out. */
export function HoldChip({ secondsLeft, label, className }: HoldChipProps) {
  const isHeld = secondsLeft !== null;
  return (
    <p
      className={cn(
        'inline-flex h-7 items-center gap-2 rounded-md px-2 text-caption font-semibold whitespace-nowrap',
        isHeld ? 'bg-slate-200 text-heading' : 'bg-warning-50 text-warning-800',
        className,
      )}
    >
      <ClockIcon className="size-4" />
      {isHeld ? (
        <>
          {label} <span className="font-bold">{formatShortCountdown(secondsLeft)}</span>
        </>
      ) : (
        'Hold ended'
      )}
    </p>
  );
}
