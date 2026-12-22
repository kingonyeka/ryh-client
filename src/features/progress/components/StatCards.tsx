import type { ComponentType, ReactNode } from 'react';

import {
  CalendarIcon,
  ChevronDownIcon,
  ScaleIcon,
  TargetIcon,
  type IconProps,
} from '@/components/ui/icons';
import { formatDay } from '@/lib/dates';
import { cn } from '@/lib/utils';

import type { WeightSummary } from '../schemas';
import { formatNumber, fromKg, type WeightUnit } from '../units';

type StatProps = {
  icon: ComponentType<IconProps>;
  label: string;
  /** Top right, e.g. "32%". */
  aside?: string;
  children: ReactNode;
};

function Stat({ icon: Icon, label, aside, children }: StatProps) {
  return (
    <div className="flex min-w-0 flex-col rounded-md bg-navy-200 px-4 pt-4 pb-4 md:px-6 md:pt-6 md:pb-5">
      <p className="flex items-start gap-2 text-body-sm text-heading md:items-center md:text-body">
        <Icon className="mt-0.5 size-4 md:mt-0" />
        <span className="flex-1">{label}</span>
        {aside && <span className="text-body-sm font-bold">{aside}</span>}
      </p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Value({ kg, unit, className }: { kg: number; unit: WeightUnit; className?: string }) {
  return (
    <p className={cn('flex items-baseline gap-1 text-heading', className)}>
      <span className="text-h2 md:text-tagline">{formatNumber(Math.abs(kg), unit)}</span>
      <span className="text-body-lg">{unit}</span>
    </p>
  );
}

/** WJ·01's four tiles: where they started, now, lost so far and to the goal. */
export function StatCards({ summary, unit }: { summary: WeightSummary; unit: WeightUnit }) {
  const { start, latest, lostKg, lostPercent, goal, toGoalKg, goalPercent } = summary;
  const isUp = lostKg !== null && lostKg < 0;

  return (
    <div
      className={cn('grid grid-cols-2 gap-3 md:gap-4', goal ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}
    >
      {start && (
        <Stat icon={CalendarIcon} label={start.at ? `Started · ${formatDay(start.at)}` : 'Started'}>
          <Value kg={start.weightKg} unit={unit} />
        </Stat>
      )}
      <Stat icon={ScaleIcon} label={latest ? `Now · ${formatDay(latest.takenAt)}` : 'Now'}>
        {latest ? (
          <Value kg={latest.weightKg} unit={unit} />
        ) : (
          <p className="text-body text-muted">Log your first weight</p>
        )}
      </Stat>
      <Stat icon={ChevronDownIcon} label={isUp ? 'Up so far' : 'Lost so far'}>
        {lostKg === null ? (
          <p className="text-body text-muted">After your first weigh-in</p>
        ) : (
          <div className="flex items-center gap-3">
            <Value kg={lostKg} unit={unit} />
            {lostPercent !== null && (
              <span className="rounded-sm bg-background px-2 py-1 text-caption font-semibold text-heading">
                {Math.abs(lostPercent).toFixed(1)}%
              </span>
            )}
          </div>
        )}
      </Stat>
      {goal && (
        <Stat
          icon={TargetIcon}
          label={`To goal · ${fromKg(goal.weightKg, unit).toFixed(0)} ${unit}`}
          aside={goalPercent === null ? undefined : `${goalPercent}%`}
        >
          {toGoalKg === null ? (
            <p className="text-body text-muted">After your first weigh-in</p>
          ) : (
            <Value kg={toGoalKg} unit={unit} />
          )}
          <div
            role="progressbar"
            aria-label="Progress to your goal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={goalPercent ?? 0}
            className="mt-2 h-2 overflow-hidden rounded-full bg-background md:w-55"
          >
            <div
              className="h-full rounded-full bg-navy-900"
              style={{ width: `${goalPercent ?? 0}%` }}
            />
          </div>
        </Stat>
      )}
    </div>
  );
}
