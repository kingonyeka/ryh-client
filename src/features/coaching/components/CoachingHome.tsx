'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useProgram, useWaitlist } from '@/features/enrollment';

import { useCoaching } from '../hooks/useCoaching';
import { CoachingSkeleton } from './CoachingSkeleton';
import { CoachingHero } from './join/CoachingHero';
import { CoachingQuote, NextCohortCard, OtherDates } from './join/NextCohortCard';
import { LockedWeeks, WeekLooksLike } from './join/ProgramDetails';
import { NoCohortOpen, OnWaitlist } from './join/Waitlist';
import { WhileYouWait } from './join/WhileYouWait';
import { OverviewTab } from './overview/OverviewTab';

/**
 * `/learn/coaching`: the Overview for members (MT·02); otherwise the program and its next cohort
 * (CE·01), the waitlist (CE·06) or "No coaching cohort is open" (CE·05).
 */
export function CoachingHome() {
  const coaching = useCoaching();
  const isOutsider = !coaching.enrolmentId;
  const program = useProgram();
  const waitlist = useWaitlist(isOutsider && Boolean(coaching.me.data?.onWaitlist));
  const enrolment = coaching.enrolment.data;

  if (enrolment) return <OverviewTab enrolment={enrolment} />;

  const queries = [program, waitlist];
  if (queries.some((query) => query.isLoadingError)) {
    return (
      <Alert tone="error" title="We couldn't load coaching" className="mt-8">
        Please check your connection and try again.
        <Button
          variant="secondary"
          size="md"
          className="mt-3 flex"
          onClick={() =>
            queries.filter((query) => query.isLoadingError).forEach((q) => void q.refetch())
          }
        >
          Try again
        </Button>
      </Alert>
    );
  }
  if (!program.data || waitlist.isLoading) return <CoachingSkeleton />;

  const next = program.data.nextCohort;
  if (next) {
    return (
      <>
        <CoachingHero program={program.data} />
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23.75rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <WeekLooksLike program={program.data} />
            <LockedWeeks program={program.data} />
          </div>
          <div className="flex flex-col gap-6">
            <NextCohortCard cohort={next} />
            {program.data.otherCohorts.length > 0 && (
              <OtherDates cohorts={program.data.otherCohorts} />
            )}
            <CoachingQuote />
          </div>
        </div>
      </>
    );
  }
  if (waitlist.data?.onWaitlist) {
    return (
      <OnWaitlist
        program={program.data}
        waitlist={waitlist.data}
        email={coaching.account.data?.email ?? 'you'}
      />
    );
  }
  return (
    <>
      <NoCohortOpen program={program.data} />
      <WhileYouWait program={program.data} />
    </>
  );
}
