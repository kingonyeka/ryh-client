'use client';

import { useSearchParams } from 'next/navigation';

import calendarImage from '@/assets/portal/calendar-done.png';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  CalendarIcon,
  CheckCircleIcon,
  HomeIcon,
  InfoIcon,
  MailIcon,
  VideoIcon,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { AddToCalendarButton, useCalendarSync } from '@/features/calendar-sync';
import { Confetti } from '@/features/booking';
import { dayPhrase } from '@/lib/dates';
import { maskEmail } from '@/lib/mask-email';

import { formatWhen, readTime, readZone, rescheduledHref, WAS_PARAM } from '../change-visit';
import { consultationHref, CONSULTATIONS_HREF } from '../visit-state';
import { ChangePage, GoTo } from './ChangePage';

const TITLE = "You're rescheduled";
const HOME_HREF = '/home';

function RescheduledSkeleton() {
  return (
    <SkeletonGroup label="Loading your new time">
      <div className="flex flex-col items-center rounded-lg bg-background px-6 py-10">
        <Skeleton className="size-38" />
        <Skeleton className="mt-4 h-8 w-48" />
        <Skeleton className="mt-5 h-12 w-96 max-w-full" />
        <Skeleton className="mt-4 h-6 w-80 max-w-full rounded-sm" />
        <Skeleton className="mt-6 h-14 w-176 max-w-full" />
      </div>
      <div className="mt-6 grid gap-4 md:mt-10 md:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Skeleton tone="page" className="h-21 rounded-lg" />
        <Skeleton tone="page" className="h-21 rounded-lg" />
      </div>
    </SkeletonGroup>
  );
}

/** RS·03 `/consultations/:id/rescheduled`: the new time, and the one it was. */
/** "Add to calendar", or one line once their calendar has synced: the new time is in it already. */
function CalendarCard() {
  const isSynced = useCalendarSync('consultations').status === 'synced';

  return (
    <section
      aria-label="Your calendar"
      className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-background p-5 md:px-6"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-warning-400 text-heading">
        {isSynced ? <CalendarCheckIcon className="size-5" /> : <CalendarIcon className="size-5" />}
      </span>
      {isSynced ? (
        <p className="min-w-0 flex-1 basis-44 text-body font-bold text-heading">
          Your calendar updates by itself.
        </p>
      ) : (
        <div className="min-w-0 flex-1 basis-44">
          <h2 className="text-body font-bold text-heading">Add to calendar</h2>
          <p className="text-caption text-muted">Moved and cancelled calls update by themselves.</p>
        </div>
      )}
      <AddToCalendarButton variant="secondary" size="sm" />
    </section>
  );
}

export function RescheduledScreen({ bookingId }: { bookingId: string }) {
  const searchParams = useSearchParams();
  const was = readTime(searchParams, WAS_PARAM);
  const timeZone = readZone(searchParams);
  const isStillOld = (startsAt: string) =>
    was !== undefined && Date.parse(startsAt) === Date.parse(was);

  return (
    <ChangePage
      bookingId={bookingId}
      returnTo={rescheduledHref(bookingId)}
      title={TITLE}
      skeleton={<RescheduledSkeleton />}
      isOutdated={(booking) => isStillOld(booking.startsAt)}
      className="max-w-240 lg:pt-4"
    >
      {({ booking, now, account }) => {
        if (booking.status !== 'confirmed') return <GoTo href={consultationHref(bookingId)} />;
        const { startsAt, visitType, clinician } = booking;

        return (
          <>
            <div className="@container relative overflow-hidden rounded-lg bg-navy-100">
              <Confetti isAtEdges />
              <div className="relative flex flex-col items-center px-5 pt-8 pb-10 text-center md:px-8 md:pt-10 md:pb-14">
                <div className="relative size-30 motion-safe:animate-pop md:size-38">
                  <ContentImage
                    src={calendarImage}
                    alt=""
                    fill
                    sizes="152px"
                    className="object-contain"
                  />
                </div>
                <p className="mt-2 inline-flex items-center gap-2 rounded-md bg-background px-3 py-1.5 text-body text-success-800">
                  <CheckCircleIcon className="size-4" />
                  Reschedule confirmed
                </p>
                <h1 className="mt-4 text-h1-mobile text-heading md:text-tagline">{TITLE}</h1>
                <p className="mt-2 text-body-lg text-muted md:text-subheading md:font-normal">
                  See you {dayPhrase(startsAt, now, timeZone)}, {account.firstName}.{' '}
                  {clinician.name} has the new time.
                </p>
                <div className="mt-6 flex w-full flex-col gap-3 rounded-md bg-background p-4 text-left shadow-low md:w-auto @4xl:flex-row @4xl:items-center @4xl:gap-4 @4xl:py-2 @4xl:pr-2 @4xl:pl-5">
                  <p className="flex items-center gap-2 text-body-lg font-bold text-heading">
                    <CalendarIcon className="size-5 shrink-0 text-primary" />
                    {formatWhen(startsAt, timeZone)}
                  </p>
                  <p className="flex items-center gap-2 text-body text-muted @4xl:border-l @4xl:border-border @4xl:pl-4">
                    <VideoIcon className="size-5 shrink-0 text-heading" />
                    Video · {visitType.minutes} min · {clinician.name}
                  </p>
                  {was && !isStillOld(startsAt) && (
                    <p className="rounded-md bg-slate-100 px-3 py-2.5 text-caption font-semibold text-muted">
                      Was {formatWhen(was, timeZone)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:mt-10 md:grid-cols-[minmax(0,1fr)_22.5rem]">
              <CalendarCard />
              <div className="flex items-center gap-4 rounded-lg border border-border bg-background p-5 md:px-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-navy-100 text-heading">
                  <MailIcon className="size-5" />
                </span>
                <p className="min-w-0 text-body text-muted">
                  We emailed the updated details to{' '}
                  <strong className="block font-bold break-words text-heading">
                    {maskEmail(account.email)}
                  </strong>
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 md:mt-12 md:flex-row">
              <ButtonLink href={CONSULTATIONS_HREF} className="px-8">
                Back to consultations
                <ArrowRightIcon className="size-5" />
              </ButtonLink>
              <ButtonLink href={HOME_HREF} variant="secondary" className="px-8">
                <HomeIcon className="size-5" />
                Go to dashboard
              </ButtonLink>
            </div>
            <p className="mt-5 flex items-center justify-center gap-2 text-caption text-muted">
              <InfoIcon className="size-4 shrink-0" />
              The waiting room opens 15 minutes before the call.
            </p>
          </>
        );
      }}
    </ChangePage>
  );
}
