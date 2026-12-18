'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useAssignments } from '@/features/enrollment';
import { useNow } from '@/hooks/useNow';
import { getErrorCode } from '@/lib/api-client';
import { formatDay, formatTime } from '@/lib/dates';

import { useAssignment, useAssignmentChanges } from '../../hooks/useAssignment';
import { useCoaching } from '../../hooks/useCoaching';
import { COACHING_HREFS } from '../../links';
import { TabSkeletonBody } from '../CoachingSkeleton';
import { Card } from '../shared/parts';
import { TAB_GRID } from '../shared/TabLayout';
import { AnswerForm } from './AnswerForm';
import { FeedbackCard, Instructions, SubmissionCard, WaitingCard } from './AssignmentCards';
import { AssignmentFacts, AssignmentTitle, Breadcrumbs } from './AssignmentParts';

const PAUSED = 'enrolment_paused';

function AssignmentSkeleton() {
  return (
    <SkeletonGroup label="Loading the assignment">
      <div className="mt-8 flex gap-4">
        <Skeleton tone="page" className="size-14" />
        <div className="flex-1">
          <Skeleton tone="page" className="h-5 w-48" />
          <Skeleton tone="page" className="mt-3 h-12 w-2/3" />
        </div>
      </div>
      <div className="mt-6">
        <TabSkeletonBody />
      </div>
    </SkeletonGroup>
  );
}

function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (getErrorCode(error) === PAUSED) {
    return (
      <Alert tone="warning" title="Your place is paused" className="mt-8">
        A monthly payment didn&apos;t go through. Pay it to open your assignments again.
        <ButtonLink href={COACHING_HREFS.payments} variant="secondary" size="sm" className="mt-3">
          Pay now
        </ButtonLink>
      </Alert>
    );
  }
  return (
    <Alert tone="error" title="We couldn't load this assignment" className="mt-8">
      Please check your connection and try again.
      <Button variant="secondary" size="md" className="mt-3 flex" onClick={onRetry}>
        Try again
      </Button>
    </Alert>
  );
}

/** A week's assignment (MT·08 to write it, MT·09 once it's reviewed). */
export function AssignmentScreen({ week }: { week: number }) {
  const router = useRouter();
  const now = useNow();
  const coaching = useCoaching();
  const enrolmentId = coaching.enrolmentId;
  const assignment = useAssignment(enrolmentId, week);
  const list = useAssignments(enrolmentId);
  const changes = useAssignmentChanges(enrolmentId ?? '', week);
  const isOutsider = !coaching.isLoading && !coaching.hasFailed && !enrolmentId;
  const coach = coaching.enrolment.data?.program.coach.name ?? 'Dr. Dieter';

  useEffect(() => {
    if (isOutsider) router.replace(COACHING_HREFS.overview);
  }, [isOutsider, router]);

  function content() {
    if (coaching.hasFailed) return <LoadError error={undefined} onRetry={coaching.retry} />;
    if (assignment.isLoadingError) {
      return <LoadError error={assignment.error} onRetry={() => void assignment.refetch()} />;
    }
    const detail = assignment.data;
    if (!detail || !now) return <AssignmentSkeleton />;

    const { submission } = detail;
    const isDone = submission && (detail.state === 'submitted' || detail.state === 'reviewed');
    const next = list.data?.assignments.find((item) => item.week === week + 1)?.opensAt;

    return (
      <>
        <AssignmentTitle detail={detail} now={now} />
        <div className={`mt-6 ${TAB_GRID}`}>
          <div className="flex min-w-0 flex-col gap-6">
            {isDone && detail.state === 'reviewed' && (
              <FeedbackCard submission={submission} week={week} />
            )}
            {isDone && detail.state === 'submitted' && (
              <WaitingCard hours={detail.reviewWithinHours} coach={coach} />
            )}
            {isDone && <SubmissionCard detail={detail} submission={submission} />}
            {!isDone && <Instructions detail={detail} />}
            {!isDone && detail.state !== 'opens_with_week' && enrolmentId && (
              <AnswerForm detail={detail} changes={changes} />
            )}
            {detail.state === 'opens_with_week' && (
              <Card>
                <p className="text-body text-muted">
                  This assignment opens after the Week {week} live class
                  {detail.opensAt
                    ? `, on ${formatDay(detail.opensAt)} at ${formatTime(detail.opensAt)}`
                    : ''}
                  .
                </p>
              </Card>
            )}
          </div>
          <AssignmentFacts detail={detail} coach={coach} nextOpensAt={next} />
        </div>
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        <Breadcrumbs week={week} />
        {content()}
      </div>
    </main>
  );
}
