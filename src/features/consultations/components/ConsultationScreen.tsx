'use client';

import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useReports } from '@/features/reports';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';
import { formatDay, formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { useMemberBooking } from '../hooks/useBookings';
import type { MemberBooking } from '../schemas';
import {
  CONSULTATIONS_HREF,
  consultationHref,
  visitStatus,
  type VisitStatus,
} from '../visit-state';
import { StatusNote } from './StatusNote';
import { UpcomingVisit } from './UpcomingVisit';
import { VisitReport } from './VisitReport';

const NOT_FOUND = 'booking_not_found';

const QUIET = 'bg-surface text-muted';
const CHIPS: Record<VisitStatus, { label: string; className: string }> = {
  upcoming: { label: 'Upcoming', className: 'bg-info-subtle text-info-strong' },
  now: { label: 'Today', className: 'bg-info-subtle text-info-strong' },
  completed: { label: 'Completed', className: 'bg-success-subtle text-success-strong' },
  'no-show': { label: 'Missed', className: QUIET },
  missed: { label: "Didn't happen", className: QUIET },
  cancelled: { label: 'Cancelled', className: QUIET },
  conflict: { label: 'Needs a new time', className: 'bg-error-subtle text-error-strong' },
  unpaid: { label: 'Not paid yet', className: 'bg-warning-subtle text-warning-strong' },
  expired: { label: 'Not booked', className: QUIET },
};

function VisitHeading({ booking, status }: { booking: MemberBooking; status: VisitStatus }) {
  const { visitType, clinician, startsAt } = booking;
  const chip = CHIPS[status];

  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0">
        <p
          className={cn(
            'inline-flex rounded-md px-2.5 py-1.5 text-caption font-semibold uppercase',
            chip.className,
          )}
        >
          {chip.label} · {formatDay(startsAt)}
        </p>
        <h1 className="mt-3 text-h2 text-heading md:text-h1">{visitType.name}</h1>
        <p className="mt-2 text-body text-muted">
          Video call with {clinician.name} · {formatTime(startsAt)} · {visitType.minutes} min
        </p>
      </div>
      {status === 'upcoming' && (
        <div className="flex shrink-0 flex-wrap gap-2 whitespace-nowrap">
          <ComingSoonButton variant="secondary" className="px-6 md:order-2">
            Reschedule
          </ComingSoonButton>
          <ComingSoonButton variant="tertiary">Cancel visit</ComingSoonButton>
        </div>
      )}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <SkeletonGroup label="Loading your consultation" className="flex flex-col gap-6">
      <div>
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-4 h-9 w-80 max-w-full" />
        <Skeleton className="mt-3 h-4 w-56 rounded-sm" />
      </div>
      <Skeleton className="h-32 rounded-lg" />
      <Skeleton className="h-72 rounded-lg" />
    </SkeletonGroup>
  );
}

type RetryAlertProps = { title: string; isRetrying: boolean; onRetry: () => void };

function RetryAlert({ title, isRetrying, onRetry }: RetryAlertProps) {
  return (
    <Alert tone="error" title={title}>
      Your booking is safe. Please check your connection and try again.
      <Button
        variant="secondary"
        size="sm"
        className="mt-3 flex"
        isLoading={isRetrying}
        loadingLabel="Loading again…"
        onClick={onRetry}
      >
        Try again
      </Button>
    </Alert>
  );
}

/** C·A1 and C·A4 `/consultations/:id`: one consultation, before or after the call. */
export function ConsultationScreen({ bookingId }: { bookingId: string }) {
  const account = useRequireAccount(consultationHref(bookingId));
  const isMember = Boolean(account.data);
  const query = useMemberBooking(bookingId, isMember);
  const reports = useReports(isMember);
  const now = useNow();
  const booking = query.data;
  const failed = account.isError ? account : query.isError ? query : undefined;

  function renderBody() {
    if (getErrorCode(query.error) === NOT_FOUND) {
      return (
        <Alert tone="warning" title="We couldn't find this consultation">
          It may belong to another account. Yours are all under Consultations.
        </Alert>
      );
    }
    if (failed) {
      return (
        <RetryAlert
          title="We couldn't load this consultation"
          isRetrying={failed.isFetching}
          onRetry={() => void failed.refetch()}
        />
      );
    }
    if (!booking || !now || reports.isLoading) return <DetailsSkeleton />;

    const status = visitStatus(booking, now);
    const report = reports.data?.find((item) => item.bookingId === booking.id);
    // In the waiting room or on the call it's still ahead, until the time is over.
    const isAhead =
      status === 'upcoming' || (status === 'now' && Date.parse(booking.endsAt) > now.getTime());

    return (
      <>
        <VisitHeading booking={booking} status={status} />
        {isAhead ? (
          <UpcomingVisit booking={booking} now={now} lastReport={reports.data?.[0]} />
        ) : report ? (
          <VisitReport reportId={report.id} shortName={booking.visitType.shortName} />
        ) : reports.isError && status === 'completed' ? (
          <RetryAlert
            title="We couldn't load your report"
            isRetrying={reports.isFetching}
            onRetry={() => void reports.refetch()}
          />
        ) : (
          <StatusNote booking={booking} status={status} />
        )}
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10">
      <div className="mx-auto w-full max-w-7xl">
        <Link
          href={CONSULTATIONS_HREF}
          className="inline-flex h-9 press items-center gap-2 rounded-md border border-border bg-background px-3 text-body font-semibold text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ArrowLeftIcon className="size-5" />
          Consultations
        </Link>
        {(!booking || !now || reports.isLoading) && <h1 className="sr-only">Your consultation</h1>}
        <div className="@container mt-6 rounded-lg border border-border bg-background">
          <div className="flex flex-col gap-6 p-5 md:p-8">{renderBody()}</div>
        </div>
      </div>
    </main>
  );
}
