import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowRightIcon, CalendarIcon, ClockIcon } from '@/components/ui/icons';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { checkInDetail, type CheckIn } from '../hooks/useProgram';
import { WEIGHT_HREF } from '../links';
import type { WeightEntry, WeightSummary } from '../schemas';
import { formatNumber, formatWeight, type WeightUnit } from '../units';

/** The streak bar shows at least the 12 program weeks. */
const STREAK_BAR_WEEKS = 12;

const CARD = 'flex flex-col rounded-md p-6';
const EYEBROW = 'text-caption font-bold tracking-wide';

/** "Your new totals": lost since the start, and a small line from the start to now. */
export function TotalsCard({
  summary,
  entries,
  unit,
}: {
  summary: WeightSummary;
  /** Oldest first. */
  entries: readonly WeightEntry[];
  unit: WeightUnit;
}) {
  const { start, lostKg, lostPercent, latest } = summary;
  const weights = [
    ...(start?.source === 'assessment' ? [start.weightKg] : []),
    ...entries.map((e) => e.weightKg),
  ];
  const high = Math.max(...weights);
  const low = Math.min(...weights);
  const range = high - low || 1;
  const points = weights
    .map(
      (kg, index) =>
        `${(index / Math.max(1, weights.length - 1)) * 100},${((high - kg) / range) * 100}`,
    )
    .join(' ');
  const isUp = lostKg !== null && lostKg < 0;

  return (
    <section
      aria-label="Your new totals"
      className={cn(CARD, 'border border-border bg-background')}
    >
      <div className="flex items-center justify-between gap-3">
        <p className={cn(EYEBROW, 'text-muted')}>Your new totals</p>
        {start?.at && (
          <span className="rounded-sm bg-success-25 px-2 py-1 text-caption font-semibold text-success-strong">
            Since {formatDay(start.at)}
          </span>
        )}
      </div>
      <p className="mt-5 flex items-baseline gap-3 text-heading">
        <span className="text-h1">{formatWeight(Math.abs(lostKg ?? 0), unit)}</span>
        <span className="text-body-lg text-muted">
          {isUp ? 'up' : 'lost'}
          {lostPercent !== null && ` · ${Math.abs(lostPercent).toFixed(1)}%`}
        </span>
      </p>
      {weights.length > 1 && (
        <svg
          aria-hidden="true"
          viewBox="-2 -8 104 116"
          preserveAspectRatio="none"
          className="mt-5 h-14 w-full overflow-visible"
        >
          <polyline
            points={points}
            fill="none"
            className="stroke-navy-900"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      <p className="mt-3 flex justify-between text-caption text-muted">
        <span>{start ? formatWeight(start.weightKg, unit) : ''}</span>
        <span className="font-semibold text-heading">
          {latest ? `${formatNumber(latest.weightKg, unit)} ${unit}` : ''}
        </span>
      </p>
    </section>
  );
}

/** "7 weeks of logging": a dash per week, filled for the streak. */
export function StreakCard({ weeks }: { weeks: number }) {
  const total = Math.max(STREAK_BAR_WEEKS, weeks);
  return (
    <section aria-label="Logging streak" className={cn(CARD, 'bg-success-300')}>
      <div className="flex items-center justify-between gap-3">
        <p className={cn(EYEBROW, 'text-heading')}>Logging streak</p>
        <span className="flex size-9 items-center justify-center rounded-md bg-background text-heading">
          <CalendarIcon className="size-5" />
        </span>
      </div>
      <p className="mt-4 text-h2 text-heading">
        {weeks === 1 ? '1 week of logging' : `${weeks} weeks of logging`}
      </p>
      <p className="mt-2 text-body text-heading">Every week in a row. Small habit, big signal.</p>
      <div aria-hidden="true" className="mt-auto flex gap-1 pt-6">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-2 flex-1 rounded-full',
              index < weeks ? 'bg-success-800' : 'bg-background',
            )}
          />
        ))}
      </div>
      <p
        aria-hidden="true"
        className="mt-2 flex justify-between text-caption font-semibold text-heading"
      >
        <span>Week 1</span>
        <span>Week {total}</span>
      </p>
    </section>
  );
}

/** "Next up": the week's check-in for program members, else the next weigh-in. */
export function NextUpCard({ checkIn }: { checkIn: CheckIn | undefined }) {
  return (
    <section aria-label="Next up" className={cn(CARD, 'bg-navy-900 text-on-brand')}>
      <div className="flex items-center justify-between gap-3">
        <p className={cn(EYEBROW, 'text-on-brand-muted')}>Next up</p>
        {checkIn && (
          <span className="flex items-center gap-1 text-caption font-semibold">
            <ClockIcon className="size-4 text-primary" />
            Due this week
          </span>
        )}
      </div>
      <h2 className="mt-4 text-h2">
        {checkIn ? `Your Week ${checkIn.week} check-in is due` : 'Weigh in again next week'}
      </h2>
      <p className="mt-2 text-body text-on-brand-muted">
        {checkIn ? checkInDetail(checkIn) : 'The same time of day keeps your trend honest.'}
      </p>
      <ButtonLink
        href={checkIn ? checkIn.href : WEIGHT_HREF}
        size="md"
        className="mt-auto self-start"
      >
        {checkIn ? 'Start check-in' : 'See your trend'}
        <ArrowRightIcon className="size-5" />
      </ButtonLink>
    </section>
  );
}
