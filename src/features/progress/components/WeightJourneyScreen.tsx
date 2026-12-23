'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { ChevronDownIcon, PlusIcon } from '@/components/ui/icons';
import type { Enrolment } from '@/features/enrollment';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { cn } from '@/lib/utils';

import { useWeight, useWeightEntries } from '../hooks/useWeight';
import { useProgram } from '../hooks/useProgram';
import { useWeightUnit } from '../hooks/useWeightUnit';
import { WEIGHT_HREF } from '../links';
import { CheckInCard } from './CheckInCard';
import { LogWeightDrawer } from './LogWeightDrawer';
import { MilestoneCards } from './MilestoneCards';
import { RecentEntries } from './RecentEntries';
import { StatCards } from './StatCards';
import { TrendChart } from './TrendChart';
import { JourneySkeleton, NoWeightYet, WeightError } from './WeightStates';

/** "Week 6 of 12" and a dash per week: done, this one, still to come. */
function WeekDots({ enrolment }: { enrolment: Enrolment }) {
  const { week, of } = enrolment.progress;
  return (
    <div className="flex flex-col items-end gap-2">
      <p className="text-body font-bold text-heading">
        Week {week} of {of}
      </p>
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: of }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-2 w-5 rounded-full',
              index + 1 < week && 'bg-primary',
              index + 1 === week && 'bg-navy-900',
              index + 1 > week && 'bg-slate-200',
            )}
          />
        ))}
      </div>
    </div>
  );
}

const LEGEND = (
  <ul aria-hidden="true" className="flex flex-wrap gap-x-5 gap-y-2 text-caption text-muted">
    <li className="flex items-center gap-2">
      <span className="h-0.5 w-5 rounded-full bg-primary" />
      Your weight
    </li>
    <li className="flex items-center gap-2">
      <span className="size-3 rounded-full bg-success-500" />
      Milestone
    </li>
    <li className="flex items-center gap-2">
      <span className="w-5 border-t-2 border-dashed border-success-500" />
      Goal
    </li>
  </ul>
);

/** WJ·01 `/progress/weight`: stats, the trend with milestones, recent entries and the check-in. */
export function WeightJourneyScreen() {
  const account = useRequireAccount(WEIGHT_HREF);
  const isMember = Boolean(account.data);
  const summary = useWeight(isMember);
  const entries = useWeightEntries({}, isMember);
  const { enrolment, checkIn } = useProgram(isMember);
  const [unit] = useWeightUnit();
  const [isLogging, setIsLogging] = useState(false);
  const isStarted = enrolment?.progress.started === true;

  function renderBody() {
    const failed = [summary, entries].filter((query) => query.isLoadingError);
    if (failed.length > 0) {
      return (
        <WeightError
          title="We couldn't load your weight journey"
          onRetry={() => failed.forEach((query) => void query.refetch())}
        />
      );
    }
    if (!summary.data || !entries.data || enrolment === undefined) return <JourneySkeleton />;
    if (!summary.data.start) return <NoWeightYet onLog={() => setIsLogging(true)} />;

    return (
      <>
        <div className="mt-6">
          <StatCards summary={summary.data} unit={unit} />
        </div>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
          <section
            aria-labelledby="your-trend"
            className="rounded-lg border border-border bg-background p-6 md:p-8"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 id="your-trend" className="text-title text-heading">
                  Your trend
                </h2>
                <p className="mt-1 text-body-sm text-muted">
                  Weekly weigh-ins since{' '}
                  {summary.data.start.source === 'assessment'
                    ? 'your assessment'
                    : 'your first entry'}
                </p>
              </div>
              {LEGEND}
            </div>
            <TrendChart summary={summary.data} entries={[...entries.data].reverse()} unit={unit} />
            <MilestoneCards milestones={summary.data.milestones} unit={unit} />
          </section>
          <div className="flex flex-col gap-6">
            <RecentEntries entries={summary.data.recent} unit={unit} />
            {checkIn && <CheckInCard checkIn={checkIn} />}
          </div>
        </div>
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-page lg:pt-9">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-body text-muted">
            Your progress
            {enrolment && (
              <>
                <ChevronDownIcon className="size-4 -rotate-90" />
                {enrolment.program.title}
              </>
            )}
          </p>
          <h1 className="mt-2 text-h2 text-heading md:text-h1">My weight journey</h1>
        </div>
        <div className="flex flex-wrap items-end gap-6">
          {enrolment && isStarted && <WeekDots enrolment={enrolment} />}
          <Button size="md" onClick={() => setIsLogging(true)} className="h-12">
            <PlusIcon className="size-5" />
            Log new weight
          </Button>
        </div>
      </div>
      {renderBody()}
      <LogWeightDrawer
        isOpen={isLogging}
        onClose={() => setIsLogging(false)}
        latest={summary.data?.latest}
      />
    </main>
  );
}
