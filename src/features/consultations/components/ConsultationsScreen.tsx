'use client';

import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CalendarIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { BOOK_CONSULTATION_HREF } from '@/features/checkout';
import { useReports } from '@/features/reports';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { useBookings } from '../hooks/useBookings';
import type { BookingList, MemberBooking } from '../schemas';
import { CONSULTATIONS_HREF, visitStatus } from '../visit-state';
import { NextVisitCard, VisitRow } from './VisitRows';

const SKELETON_ROWS = 2;

function ListSkeleton() {
  return (
    <SkeletonGroup label="Loading your consultations" className="flex flex-col gap-3">
      <div className="rounded-lg bg-brand-deep p-5">
        <div className="flex items-center gap-3.5">
          <Skeleton tone="brand" className="h-15 w-14" />
          <div className="flex-1">
            <Skeleton tone="brand" className="h-5 w-56 max-w-full rounded-sm" />
            <Skeleton tone="brand" className="mt-2 h-3 w-40 max-w-full rounded-sm" />
          </div>
        </div>
        <div className="mt-8 flex gap-2">
          <Skeleton tone="brand" className="h-10 w-36" />
          <Skeleton tone="brand" className="h-10 w-28" />
        </div>
      </div>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3.5 rounded-lg border border-border bg-background p-4 md:px-5"
        >
          <Skeleton className="h-15 w-14" />
          <div className="flex-1">
            <Skeleton className="h-5 w-48 max-w-full rounded-sm" />
            <Skeleton className="mt-2 h-3 w-32 max-w-full rounded-sm" />
          </div>
          <Skeleton className="h-10 w-20" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-8">
      <h2 className="text-caption font-bold tracking-wide text-muted uppercase">{title}</h2>
      <ul className="mt-3 flex flex-col gap-3">{children}</ul>
    </section>
  );
}

function Empty() {
  return (
    <div className="flex flex-col items-center rounded-lg border border-border bg-background px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-lg bg-surface text-heading">
        <CalendarIcon className="size-6" />
      </span>
      <h2 className="mt-4 text-h3 text-heading">No consultations yet</h2>
      <p className="mt-2 max-w-110 text-body text-muted">
        Book a video call with Dr. Dieter. He reads your profile before the call and sends a written
        report after it.
      </p>
      <ButtonLink href={BOOK_CONSULTATION_HREF} size="md" className="mt-6">
        Book your first consultation
      </ButtonLink>
    </div>
  );
}

type VisitListProps = { bookings: BookingList; withReport: ReadonlySet<string>; now: Date };

function VisitList({ bookings: { upcoming, past }, withReport, now }: VisitListProps) {
  if (upcoming.length + past.length === 0) return <Empty />;

  const next = upcoming.find((booking) => visitStatus(booking, now) === 'upcoming');
  const others = upcoming.filter((booking) => booking !== next);
  const isCancelled = (booking: MemberBooking) => visitStatus(booking, now) === 'cancelled';
  const completed = past.filter((booking) => !isCancelled(booking));
  const cancelled = past.filter(isCancelled);
  const row = (booking: MemberBooking) => (
    <VisitRow key={booking.id} booking={booking} now={now} hasReport={withReport.has(booking.id)} />
  );

  return (
    <>
      {next && <NextVisitCard booking={next} now={now} />}
      {others.length > 0 && <ul className="mt-3 flex flex-col gap-3">{others.map(row)}</ul>}
      {upcoming.length === 0 && (
        <p className="rounded-lg border border-border bg-background px-5 py-5 text-body text-muted">
          Nothing booked right now.
        </p>
      )}
      {completed.length > 0 && <Section title="Completed">{completed.map(row)}</Section>}
      {cancelled.length > 0 && <Section title="Cancelled">{cancelled.map(row)}</Section>}
    </>
  );
}

/** C·A `/consultations`: the next one, the others booked, and past ones with their reports. */
export function ConsultationsScreen() {
  const account = useRequireAccount(CONSULTATIONS_HREF);
  const isMember = Boolean(account.data);
  const bookings = useBookings(isMember);
  const reports = useReports(isMember);
  const now = useNow();
  const failed = account.isLoadingError ? account : bookings.isLoadingError ? bookings : undefined;

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-12">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
          <div>
            <h1 className="text-h1-mobile text-heading md:text-tagline">Consultations</h1>
            <p className="mt-2 text-body-lg text-muted">
              Your video visits with Dr. Dieter, reports and recommendations in one place.
            </p>
          </div>
          <ButtonLink href={BOOK_CONSULTATION_HREF} size="md" className="shrink-0 md:px-5">
            Book a consultation
          </ButtonLink>
        </div>

        <div className="mt-6">
          {failed ? (
            <Alert tone="error" title="We couldn't load your consultations">
              Your bookings are safe. Please check your connection and try again.
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 flex"
                isLoading={failed.isFetching}
                loadingLabel="Loading again…"
                onClick={() => void failed.refetch()}
              >
                Try again
              </Button>
            </Alert>
          ) : bookings.data && now && !reports.isLoading ? (
            <VisitList
              bookings={bookings.data}
              withReport={new Set(reports.data?.map((report) => report.bookingId))}
              now={now}
            />
          ) : (
            <ListSkeleton />
          )}
        </div>
      </div>
    </main>
  );
}
