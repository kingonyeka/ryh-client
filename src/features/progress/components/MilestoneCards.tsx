import type { ComponentType } from 'react';

import {
  CalendarIcon,
  ChartSquareIcon,
  CheckCircleIcon,
  LockIcon,
  ScaleIcon,
  TargetIcon,
  type IconProps,
} from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { milestoneDetail, milestoneStates } from '../journey';
import type { Milestone } from '../schemas';
import type { WeightUnit } from '../units';

const ICONS: Record<string, ComponentType<IconProps>> = {
  first_kg: ScaleIcon,
  five_percent: ChartSquareIcon,
  six_week_streak: CalendarIcon,
  ten_percent: TargetIcon,
};

/** WJ·01's milestones: done ones in green, then the next to reach and the rest, locked. */
export function MilestoneCards({
  milestones,
  unit,
}: {
  milestones: readonly Milestone[];
  unit: WeightUnit;
}) {
  return (
    <ul aria-label="Milestones" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {milestoneStates(milestones).map(({ milestone, state }) => {
        const isDone = state === 'done';
        const Icon = isDone ? (ICONS[milestone.key] ?? CheckCircleIcon) : LockIcon;

        return (
          <li
            key={milestone.key}
            className={cn(
              'flex flex-col rounded-md p-4',
              isDone ? 'bg-success-25' : 'border border-dashed border-border bg-background',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-9 items-center justify-center rounded-md',
                  isDone ? 'bg-success-500 text-on-primary' : 'bg-slate-100 text-muted',
                )}
              >
                <Icon className="size-5" />
              </span>
              {isDone && (
                <span className="flex items-center gap-1 rounded-sm bg-background px-2 py-1 text-caption font-semibold text-success-strong">
                  <CheckCircleIcon className="size-3.5" />
                  Done
                </span>
              )}
              {state === 'next' && (
                <span className="rounded-sm bg-slate-100 px-2 py-1 text-caption font-semibold text-muted">
                  Next
                </span>
              )}
            </div>
            <p className="mt-4 text-body-lg font-semibold text-heading">{milestone.title}</p>
            <p className="text-body-sm text-muted">
              <span className="sr-only">{isDone ? 'Reached: ' : 'Not reached yet: '}</span>
              {milestoneDetail(milestone, unit)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
