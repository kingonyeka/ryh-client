'use client';

import Link from 'next/link';

import { GoalReadiness } from '@/features/assessment';
import { formatDate, formatDay } from '@/lib/dates';

import { useAssessmentReport } from '../hooks/useReportPages';
import { reportHref } from '../links';
import { Answers } from './Answers';
import { ProfileCard } from './ProfileCard';
import { ReportBar } from './ReportBar';
import { ReportError, ReportNotFound, ReportSkeleton } from './ReportStates';
import { UnlockSections } from './UnlockSections';

const TITLE = 'Health assessment summary';

/** RP·02 `/reports/assessment`: their latest answers and what they show. */
export function AssessmentReportScreen() {
  const { account, data, isNotFound, failed, file } = useAssessmentReport();

  function renderBody() {
    if (isNotFound) return <ReportNotFound kind="assessment" />;
    if (failed) return <ReportError title="We couldn't load your assessment" query={failed} />;
    if (!data || !account) return <ReportSkeleton />;

    const { latest, reviewedIn } = data;
    const { profile, assessment } = latest;
    const date = assessment.submittedAt ? formatDate(assessment.submittedAt) : '';

    return (
      <>
        <ReportBar title={TITLE} date={date} isReviewed={Boolean(reviewedIn)} file={file} />
        <h1 className="mt-8 text-h2 text-heading md:text-tagline">
          Here&apos;s your Metabolic-Weight Profile, {account.firstName}
        </h1>
        <p className="mt-2 text-body-md text-muted">
          What your answers show, and the best next step for you.
        </p>
        {reviewedIn && (
          <p className="mt-2 text-body-md text-muted">
            Dr. Dieter went through it with you on {formatDay(reviewedIn.visitDate)}.{' '}
            <Link
              href={reportHref(reviewedIn.id)}
              className="rounded-sm font-bold text-accent underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Open the full report
            </Link>
          </p>
        )}
        <div className="mt-8 flex flex-col gap-6">
          <ProfileCard profile={profile} isReviewed={Boolean(reviewedIn)} />
          <GoalReadiness primaryGoal={profile.primaryGoal} readiness={profile.readiness} />
          <Answers profile={profile} date={date} />
          {!reviewedIn && <UnlockSections />}
        </div>
        <p className="mt-7 text-caption text-muted">
          An educational profile, not a diagnosis. Only you and your care team can see it.
        </p>
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-19.5">
      <div className="mx-auto w-full max-w-321">
        {!data && <h1 className="sr-only">{TITLE}</h1>}
        {renderBody()}
      </div>
    </main>
  );
}
