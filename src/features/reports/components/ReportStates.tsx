import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { REPORTS_HREF } from '../links';

/** A consultation report that isn't there, or no assessment taken yet. */
export function ReportNotFound({ kind }: { kind: 'consultation' | 'assessment' }) {
  const isAssessment = kind === 'assessment';
  return (
    <Alert
      tone={isAssessment ? 'info' : 'warning'}
      title={isAssessment ? 'You have no assessment yet' : "We couldn't find this report"}
    >
      {isAssessment
        ? 'Answer a few questions about your weight and health, and your summary appears here.'
        : "It may belong to another account, or Dr. Dieter hasn't published it yet."}
      <ButtonLink
        href={isAssessment ? '/assessment' : REPORTS_HREF}
        variant="secondary"
        size="sm"
        className="mt-3 flex w-fit"
      >
        {isAssessment ? 'Take the assessment' : 'My reports'}
      </ButtonLink>
    </Alert>
  );
}

type ReportErrorProps = { title: string; query: { isFetching: boolean; refetch: () => unknown } };

export function ReportError({ title, query }: ReportErrorProps) {
  return (
    <Alert tone="error" title={title}>
      Please check your connection and try again.
      <Button
        variant="secondary"
        size="sm"
        className="mt-3 flex"
        isLoading={query.isFetching}
        loadingLabel="Loading again…"
        onClick={() => void query.refetch()}
      >
        Try again
      </Button>
    </Alert>
  );
}

export function ReportSkeleton() {
  return (
    <SkeletonGroup label="Loading your report">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Skeleton tone="page" className="h-10 w-32" />
          <Skeleton tone="page" className="hidden h-8 w-56 md:block" />
        </div>
        <Skeleton tone="page" className="h-10 w-32" />
      </div>
      <Skeleton tone="page" className="mt-8 h-10 w-120 max-w-full" />
      <Skeleton tone="page" className="mt-3 h-5 w-80 max-w-full rounded-sm" />
      <Skeleton tone="page" className="mt-8 h-64 rounded-lg" />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Skeleton tone="page" className="h-28 rounded-lg" />
        <Skeleton tone="page" className="h-28 rounded-lg" />
      </div>
    </SkeletonGroup>
  );
}
