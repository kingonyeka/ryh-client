'use client';

import type { ReactNode } from 'react';

import { CheckIcon, LockIcon, TargetIcon } from '@/components/ui/icons';
import { formatDay, formatDayAndMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { useElementSize } from '../hooks/useElementSize';
import { nextMilestoneLine } from '../journey';
import type { WeightEntry, WeightSummary } from '../schemas';
import { formatNumber, formatWeight, fromKg, type WeightUnit } from '../units';
import { chartScale, weekTicks, type ChartPoint } from '../weight-chart';

/** "85 kg", "85.5 kg": a goal reads without a trailing ".0". */
function formatGoal(kg: number, unit: WeightUnit) {
  return `${Number(fromKg(kg, unit).toFixed(1))} ${unit}`;
}

/** Room around the plot, in px: y labels on the left, week labels under it. */
const PAD = { left: 48, right: 24, top: 36, bottom: 8 };
/** The line's dots, and the latest one. */
const DOT_RADIUS = 5;
const LATEST_RADIUS = 7;
/** Room each week label needs, in px. */
const LABEL_WIDTH = 64;
/** Narrower than this, milestones are ticks only (the cards under the chart name them). */
const NAMED_MILESTONES_MIN_WIDTH = 480;
/** Milestones the chart marks on the line (the streak has no weight). */
const WEIGHT_MILESTONES = new Set(['first_kg', 'five_percent', 'ten_percent']);

type Placed = ChartPoint & { left: number; top: number; entry?: WeightEntry };

function Chip({
  left,
  top,
  className,
  children,
}: {
  left: number;
  top: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ left, top }}
      className={cn(
        'absolute flex h-6 -translate-x-1/2 items-center gap-1 rounded-sm border px-2 text-caption font-semibold whitespace-nowrap',
        className,
      )}
    >
      {children}
    </span>
  );
}

type TrendChartProps = {
  summary: WeightSummary;
  /** Oldest first. */
  entries: readonly WeightEntry[];
  unit: WeightUnit;
};

/**
 * WJ·01 "Your trend": every weigh-in since the start on a line with the area under it, the
 * milestones reached on it, and dashed lines for the next milestone and the goal.
 */
export function TrendChart({ summary, entries, unit }: TrendChartProps) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const { start, goal } = summary;

  const points: (ChartPoint & { entry?: WeightEntry })[] = entries.map((entry) => ({
    at: Date.parse(entry.takenAt),
    kg: entry.weightKg,
    entry,
  }));
  // The assessment's weight comes before the first entry.
  if (start?.source === 'assessment' && start.at && Date.parse(start.at) < (points[0]?.at ?? 0)) {
    points.unshift({ at: Date.parse(start.at), kg: start.weightKg });
  }
  const first = points[0];
  const last = points.at(-1);
  const next = nextMilestoneLine(summary);

  const summaryText =
    first && last
      ? `From ${formatWeight(first.kg, unit)} on ${formatDay(new Date(first.at).toISOString())} to ${formatWeight(last.kg, unit)} on ${formatDay(new Date(last.at).toISOString())}.`
      : '';

  if (!first || !last || points.length < 2) {
    return (
      <div className="mt-6 flex h-60 items-center justify-center rounded-md border border-dashed border-border px-6 text-center text-body text-muted">
        Your trend starts to show after your second weigh-in.
      </div>
    );
  }

  const linesKg = [goal?.weightKg, next?.kg].filter((kg): kg is number => kg !== undefined);
  const scale = chartScale({ points, linesKg, unit });
  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = Math.max(0, height - PAD.top - PAD.bottom);
  const toLeft = (at: number) => PAD.left + scale.x(at) * plotWidth;
  const toTop = (kg: number) => PAD.top + scale.y(kg) * plotHeight;
  const placed: Placed[] = points.map((point) => ({
    ...point,
    left: toLeft(point.at),
    top: toTop(point.kg),
  }));
  const bottom = PAD.top + plotHeight;
  const line = placed.map((point) => `${point.left},${point.top}`).join(' ');
  const area = `M${placed[0]?.left},${bottom} L${line.replaceAll(' ', ' L')} L${placed.at(-1)?.left},${bottom} Z`;
  const ticks = weekTicks(first.at, last.at, Math.floor(plotWidth / LABEL_WIDTH));
  const isNarrow = width < NAMED_MILESTONES_MIN_WIDTH;
  const latest = placed.at(-1);

  // Each milestone reached sits on the first entry at or after the day it was reached.
  const reached = summary.milestones.flatMap((milestone) => {
    if (!milestone.achievedAt || !WEIGHT_MILESTONES.has(milestone.key)) return [];
    const at = Date.parse(milestone.achievedAt);
    const point = placed.find((item) => item.entry && item.at >= at) ?? latest;
    return point ? [{ milestone, point }] : [];
  });

  return (
    <figure className="mt-4">
      <figcaption className="sr-only">{summaryText}</figcaption>
      <div ref={ref} className="relative h-80 md:h-90" aria-hidden="true">
        {width > 0 && (
          <>
            <svg width={width} height={height} className="absolute inset-0 overflow-visible">
              {scale.ticks.map((tick) => {
                const top = PAD.top + scale.yOfTick(tick) * plotHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={PAD.left}
                      x2={PAD.left + plotWidth}
                      y1={top}
                      y2={top}
                      className="stroke-border"
                    />
                    <text
                      x={PAD.left - 12}
                      y={top + 4}
                      textAnchor="end"
                      className="fill-muted text-caption"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}
              <path d={area} className="fill-orange-50" />
              {next && (
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotWidth}
                  y1={toTop(next.kg)}
                  y2={toTop(next.kg)}
                  className="stroke-slate-300"
                  strokeDasharray="4 4"
                />
              )}
              {goal && (
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotWidth}
                  y1={toTop(goal.weightKg)}
                  y2={toTop(goal.weightKg)}
                  className="stroke-success-500"
                  strokeWidth={2}
                  strokeDasharray="8 6"
                />
              )}
              <polyline
                points={line}
                fill="none"
                className="stroke-primary"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {placed.slice(0, -1).map((point) => (
                <circle
                  key={point.at}
                  cx={point.left}
                  cy={point.top}
                  r={DOT_RADIUS}
                  strokeWidth={2}
                  className="fill-background stroke-primary"
                />
              ))}
              {latest && (
                <circle
                  cx={latest.left}
                  cy={latest.top}
                  r={LATEST_RADIUS}
                  className="fill-navy-900"
                />
              )}
            </svg>

            {/* Starts at the first point and runs right, clear of the gridline labels. */}
            <Chip
              left={(placed[0]?.left ?? 0) - 8}
              top={(placed[0]?.top ?? 0) - 36}
              className="translate-x-0 border-transparent bg-slate-100 text-heading"
            >
              {formatNumber(first.kg, unit)}
            </Chip>
            {latest && (
              <Chip
                left={Math.min(latest.left - 32, width - 56)}
                top={latest.top - 40}
                className="border-transparent bg-navy-900 text-on-brand"
              >
                {formatWeight(latest.kg, unit)}
              </Chip>
            )}
            {reached.map(({ milestone, point }) => (
              <span key={milestone.key}>
                <span
                  style={{ left: point.left, top: point.top + 20 }}
                  className="absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-background bg-success-500 text-on-primary"
                >
                  <CheckIcon className="size-3.5" strokeWidth={3} />
                </span>
                {!isNarrow && (
                  <Chip
                    left={point.left}
                    top={point.top + 36}
                    className="border-success-500 bg-background text-success-strong"
                  >
                    {milestone.title}
                  </Chip>
                )}
              </span>
            ))}
            {next && (
              <span
                style={{ left: PAD.left, top: toTop(next.kg) - 30 }}
                className="absolute flex h-6 items-center gap-1 rounded-sm border border-border bg-background px-2 text-caption font-semibold whitespace-nowrap text-muted"
              >
                <LockIcon className="size-3.5" />
                Next: {next.title} · {formatWeight(next.kg, unit)}
              </span>
            )}
            {goal && (
              <span
                style={{ right: PAD.right, top: toTop(goal.weightKg) - 30 }}
                className="absolute flex h-6 items-center gap-1 rounded-sm bg-success-25 px-2 text-caption font-semibold whitespace-nowrap text-success-strong"
              >
                <TargetIcon className="size-3.5" />
                Goal {formatGoal(goal.weightKg, unit)}
              </span>
            )}
          </>
        )}
      </div>
      {/* Week labels: Start, W1, W2… with their dates. */}
      <div aria-hidden="true" className="relative mt-3 h-9">
        {width > 0 &&
          ticks.map((tick, index) => (
            <span
              key={tick.at}
              style={{ left: toLeft(tick.at) }}
              className={cn(
                'absolute flex -translate-x-1/2 flex-col items-center text-center whitespace-nowrap',
                index === ticks.length - 1 && 'font-bold',
              )}
            >
              <span className="text-caption font-semibold text-heading">{tick.label}</span>
              <span className="text-caption text-muted">
                {formatDayAndMonth(new Date(tick.at).toISOString())}
              </span>
            </span>
          ))}
      </div>
    </figure>
  );
}
