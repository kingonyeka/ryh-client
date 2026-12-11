import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const VIEWBOX = 100;
const CENTRE = VIEWBOX / 2;

export type ScoreRingProps = {
  value: number;
  max: number;
  /** Ring thickness in viewBox units (the ring is 100 units across). */
  thickness?: number;
  /** Size the ring with this (e.g. `size-40`); colours with `arcClassName` / `trackClassName`. */
  className?: string;
  arcClassName?: string;
  trackClassName?: string;
  /** Shown in the middle (a number, an icon). */
  children?: ReactNode;
};

/**
 * A ring that fills clockwise from the top to value/max. Decorative: put the number it shows in
 * the text (or `children`) too.
 */
export function ScoreRing({
  value,
  max,
  thickness = 8,
  className,
  arcClassName = 'text-primary',
  trackClassName = 'text-navy-100',
  children,
}: ScoreRingProps) {
  const radius = CENTRE - thickness / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;

  return (
    <div className={cn('relative shrink-0', className)}>
      <svg
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        aria-hidden="true"
        className="size-full -rotate-90"
      >
        <circle
          cx={CENTRE}
          cy={CENTRE}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={thickness}
          className={trackClassName}
        />
        <circle
          data-testid="score-ring-arc"
          cx={CENTRE}
          cy={CENTRE}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={thickness}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className={cn(
            arcClassName,
            'motion-safe:transition-[stroke-dashoffset] motion-safe:duration-700',
          )}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
      )}
    </div>
  );
}
