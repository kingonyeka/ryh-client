'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { ChevronDownIcon, PlusIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/utils';

import { useWeight, useWeightEntries } from '../hooks/useWeight';
import { useWeightUnit } from '../hooks/useWeightUnit';
import { WEIGHT_HREF } from '../links';
import type { WeightEntry, WeightSummary } from '../schemas';
import { formatNumber, fromKg, type WeightUnit } from '../units';
import { weeklyBars } from '../weight-chart';
import { LogWeightDrawer } from './LogWeightDrawer';

/** Gridlines on the bars: three steps between the lowest and highest week. */
const GRID_STEPS = 3;
/** Phones show the last weeks only, so the bars keep their width. */
const PHONE_BARS = 7;

function Bars({
  summary,
  entries,
  unit,
  now,
}: {
  summary: WeightSummary;
  entries: readonly WeightEntry[];
  unit: WeightUnit;
  now: Date;
}) {
  const { start } = summary;
  if (!start) return null;
  const startAt = start.at ? Date.parse(start.at) : Date.parse(entries.at(-1)?.takenAt ?? '');
  const bars = weeklyBars(
    { weightKg: start.weightKg, at: startAt },
    entries.map((entry) => ({ at: Date.parse(entry.takenAt), kg: entry.weightKg })),
    now.getTime(),
  );
  const values = bars.flatMap((bar) => (bar.kg === null ? [] : [fromKg(bar.kg, unit)]));
  const step = Math.max(1, Math.ceil((Math.max(...values) - Math.min(...values)) / GRID_STEPS));
  const floor = Math.floor(Math.min(...values)) - step;
  const top = floor + step * (GRID_STEPS + 1);
  const ticks = Array.from({ length: GRID_STEPS + 1 }, (_, index) => top - index * step);
  const heightOf = (value: number) => `${((value - floor) / (top - floor)) * 100}%`;
  const phoneHidden = (index: number) => index < bars.length - PHONE_BARS && 'hidden sm:flex';

  return (
    <div aria-hidden="true" className="mt-10 flex gap-3">
      <div className="relative w-6 text-caption text-muted">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 -translate-y-1/2"
            style={{ bottom: heightOf(tick) }}
          >
            {tick}
          </span>
        ))}
      </div>
      <div className="flex-1">
        <div className="relative h-56">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute inset-x-0 border-t border-border"
              style={{ bottom: heightOf(tick) }}
            />
          ))}
          <div className="absolute inset-0 flex items-end gap-2">
            {bars.map((bar, index) => (
              <div
                key={bar.label}
                className={cn(
                  'relative flex h-full flex-1 items-end justify-center',
                  phoneHidden(index),
                )}
              >
                {bar.kg !== null && (bar.isCurrent || bar.label === 'Start') && (
                  <span
                    className="absolute -translate-y-full pb-1 text-caption font-bold text-heading"
                    style={{ bottom: heightOf(fromKg(bar.kg, unit)) }}
                  >
                    {formatNumber(bar.kg, unit)}
                  </span>
                )}
                <span
                  className={cn(
                    'w-full max-w-9 rounded-t-sm',
                    bar.isFuture && 'h-5 rounded-sm bg-slate-200',
                    !bar.isFuture && bar.isCurrent && 'bg-primary',
                    !bar.isFuture && !bar.isCurrent && 'bg-orange-100',
                  )}
                  style={bar.kg === null ? undefined : { height: heightOf(fromKg(bar.kg, unit)) }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          {bars.map((bar, index) => (
            <span
              key={bar.label}
              className={cn(
                'flex-1 text-center text-caption',
                phoneHidden(index),
                bar.isCurrent ? 'font-bold text-heading' : 'text-muted',
              )}
            >
              {bar.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * D·01 / D·02 "Current weight" on Home: the latest weigh-in, the change since the start, a bar
 * per week, and "Log today's weight". Opens the journey from its title.
 */
function WeightCard({
  summary,
  entries,
  now,
}: {
  summary: WeightSummary;
  entries: readonly WeightEntry[];
  now: Date;
}) {
  const [unit] = useWeightUnit();
  const [isLogging, setIsLogging] = useState(false);
  const { latest, lostKg } = summary;

  return (
    <section
      aria-labelledby="current-weight"
      className="flex flex-col rounded-lg border border-border bg-background p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="current-weight" className="text-body-sm font-semibold tracking-wide text-muted">
            <Link
              href={WEIGHT_HREF}
              className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Current weight
            </Link>
          </h2>
          {latest ? (
            <p className="mt-2 flex items-baseline gap-1 text-heading">
              <span className="text-display md:text-display-d4">
                {formatNumber(latest.weightKg, unit)}
              </span>
              <span className="text-h3">{unit}</span>
            </p>
          ) : (
            <p className="mt-2 text-body text-muted">Log your first weigh-in</p>
          )}
          {lostKg !== null && lostKg > 0 && (
            <p className="mt-2 flex w-fit items-center gap-1 rounded-sm bg-success-25 px-2 py-1 text-caption font-semibold text-success-strong">
              <ChevronDownIcon className="size-3.5" />
              {fromKg(lostKg, unit).toFixed(1)} {unit} since you started
            </p>
          )}
        </div>
        <Button size="sm" onClick={() => setIsLogging(true)}>
          <PlusIcon className="size-5" />
          Log today&apos;s weight
        </Button>
      </div>
      <Bars summary={summary} entries={entries} unit={unit} now={now} />
      <LogWeightDrawer isOpen={isLogging} onClose={() => setIsLogging(false)} latest={latest} />
    </section>
  );
}

function CardSkeleton() {
  return (
    <SkeletonGroup
      label="Loading your weight"
      className="rounded-lg border border-border bg-background p-6 md:p-8"
    >
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-3 h-14 w-40" />
      <Skeleton className="mt-8 h-56 w-full" />
    </SkeletonGroup>
  );
}

/**
 * The weight card beside one of Home's cards (D·01 the course, D·02 the week's lessons), once
 * there's a start weight. Without one, or if it can't load, the other card has the row.
 */
export function WithWeightCard({
  isEnabled,
  children,
}: {
  isEnabled: boolean;
  children: ReactNode;
}) {
  const summary = useWeight(isEnabled);
  const entries = useWeightEntries({}, isEnabled);
  const now = useNow();
  const isLoading = summary.isPending || entries.isPending || !now;
  const hasCard = isLoading ? isEnabled : Boolean(summary.data?.start && entries.data);

  return (
    <div className={cn('grid gap-6', hasCard && 'lg:grid-cols-[minmax(0,1fr)_32.5rem]')}>
      {children}
      {hasCard &&
        (isLoading || !summary.data || !entries.data || !now ? (
          <CardSkeleton />
        ) : (
          <WeightCard summary={summary.data} entries={entries.data} now={now} />
        ))}
    </div>
  );
}
