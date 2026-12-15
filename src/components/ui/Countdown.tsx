import { cn } from '@/lib/utils';

type CountdownProps = {
  days: number;
  hours: number;
  minutes: number;
  /** Read out instead of the separate tiles, e.g. "Starts in 3 days, 14 hours and 22 minutes". */
  label: string;
  className?: string;
};

/** Days, hours and minutes left, as three tiles for navy panels (D·03). */
export function Countdown({ days, hours, minutes, label, className }: CountdownProps) {
  const tiles = [
    { value: days, unit: days === 1 ? 'day' : 'days' },
    { value: hours, unit: hours === 1 ? 'hour' : 'hours' },
    { value: minutes, unit: 'min' },
  ];

  return (
    <div role="img" aria-label={label} className={cn('flex gap-2', className)}>
      {tiles.map(({ value, unit }) => (
        <span
          key={unit}
          className="flex h-20 w-19 flex-col items-center justify-center rounded-lg bg-brand text-on-brand"
        >
          <span className="text-h2 tabular-nums">{value}</span>
          <span className="text-caption">{unit}</span>
        </span>
      ))}
    </div>
  );
}
