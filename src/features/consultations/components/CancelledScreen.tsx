'use client';

import type { ComponentType } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  CalendarIcon,
  CheckCircleIcon,
  HeartPulseIcon,
  MailIcon,
  ReportIcon,
  WalletIcon,
  type IconProps,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useCoachingMe } from '@/features/enrollment';
import { useReports } from '@/features/reports';
import { formatDay } from '@/lib/dates';
import { maskEmail } from '@/lib/mask-email';
import { cn } from '@/lib/utils';

import { bookAgainHref, cancelledHref, formatWhen, isFollowUp, visitNoun } from '../change-visit';
import type { MemberBooking } from '../schemas';
import { consultationHref, CONSULTATIONS_HREF } from '../visit-state';
import { ChangePage, GoTo } from './ChangePage';

const FINISHED = 'finished';
/** Cancelling can end their access to Messages. */
const CONTACT_HREF = '/contact';

type MeaningProps = {
  icon: ComponentType<IconProps>;
  tileClassName: string;
  title: string;
  detail: string;
};

function Meaning({ icon: Icon, tileClassName, title, detail }: MeaningProps) {
  return (
    <li className="flex gap-4">
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-md text-heading',
          tileClassName,
        )}
      >
        <Icon className="size-5" />
      </span>
      <div>
        <h3 className="text-body-lg font-bold text-heading">{title}</h3>
        <p className="text-body text-muted">{detail}</p>
      </div>
    </li>
  );
}

function MeaningSkeleton() {
  return (
    <div className="flex gap-4">
      <Skeleton className="size-10" />
      <div className="flex-1">
        <Skeleton className="h-5 w-48 max-w-full rounded-sm" />
        <Skeleton className="mt-2 h-4 w-full rounded-sm" />
      </div>
    </div>
  );
}

/** RS·05 "What this means": only the lines that are true for this member. */
function WhatThisMeans({ booking }: { booking: MemberBooking }) {
  const coaching = useCoachingMe();
  const reports = useReports();
  const isInProgram = coaching.data?.enrolments.some(({ state }) => state !== FINISHED);
  const lastReport = reports.data?.[0];

  return (
    <section
      aria-labelledby="what-this-means"
      className="mt-8 rounded-lg border border-border bg-background p-5 text-left shadow-low md:p-8"
    >
      <h2 id="what-this-means" className="text-caption font-bold text-muted">
        What this means
      </h2>
      {coaching.isLoading || reports.isLoading ? (
        <SkeletonGroup label="Loading what this means" className="mt-5 flex flex-col gap-6">
          <MeaningSkeleton />
          <MeaningSkeleton />
        </SkeletonGroup>
      ) : (
        <ul className="mt-5 flex flex-col gap-6">
          {booking.orderId && (
            <Meaning
              icon={WalletIcon}
              tileClassName="bg-warning-400"
              title="You're refunded in full"
              detail="It shows on your card in 5 to 10 business days."
            />
          )}
          {isInProgram && (
            <Meaning
              icon={HeartPulseIcon}
              tileClassName="bg-orange-100"
              title="Your program continues"
              detail="Your 12-Week Metabolic Reset, its lessons and live classes carry on as normal."
            />
          )}
          {lastReport && (
            <Meaning
              icon={ReportIcon}
              tileClassName="bg-navy-100"
              title="Dr. Dieter's notes stay here"
              detail={`Your report from ${formatDay(lastReport.visitDate)} is still under Reports whenever you need it.`}
            />
          )}
          {isFollowUp(booking) ? (
            <Meaning
              icon={CalendarIcon}
              tileClassName="bg-success-300"
              title="Need another follow-up?"
              detail="The care team books these for you. Tell them when suits you."
            />
          ) : (
            <Meaning
              icon={CalendarIcon}
              tileClassName="bg-success-300"
              title="Book again whenever you're ready"
              detail={`Same ${booking.visitType.minutes}-min video call. Pick a new time in about a minute.`}
            />
          )}
        </ul>
      )}
    </section>
  );
}

function CancelledSkeleton() {
  return (
    <SkeletonGroup label="Loading your consultation" className="flex flex-col items-center">
      <Skeleton tone="page" className="size-18" />
      <Skeleton tone="page" className="mt-6 h-12 w-120 max-w-full" />
      <Skeleton tone="page" className="mt-4 h-6 w-80 max-w-full rounded-sm" />
      <Skeleton tone="page" className="mt-5 h-11 w-96 max-w-full" />
      <Skeleton tone="page" className="mt-8 h-72 w-full rounded-lg" />
    </SkeletonGroup>
  );
}

/** RS·05 `/consultations/:id/cancelled` */
export function CancelledScreen({ bookingId }: { bookingId: string }) {
  return (
    <ChangePage
      bookingId={bookingId}
      returnTo={cancelledHref(bookingId)}
      title="Your visit is cancelled"
      skeleton={<CancelledSkeleton />}
      isOutdated={(booking) => booking.status !== 'cancelled'}
      className="max-w-180 lg:pt-8"
    >
      {({ booking, account }) => {
        if (booking.status !== 'cancelled') return <GoTo href={consultationHref(bookingId)} />;
        return (
          <div className="text-center">
            <span className="mx-auto flex size-18 items-center justify-center rounded-md bg-navy-100 text-heading">
              <CheckCircleIcon className="size-8" />
            </span>
            <h1 className="mt-6 text-h1-mobile text-heading md:text-tagline">
              Your {visitNoun(booking)} is cancelled
            </h1>
            <p className="mt-2 text-body-lg text-muted md:text-subheading md:font-normal">
              No problem, {account.firstName}. Nothing else changes.
            </p>
            <p className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-md bg-slate-100 py-2 pr-2 pl-4 text-body font-semibold text-muted">
              <span className="inline-flex items-center gap-2">
                <CalendarIcon className="size-4 shrink-0" />
                {formatWhen(booking.startsAt)} · {booking.clinician.name}
              </span>
              <span className="rounded-md bg-background px-2 py-1 text-caption text-heading">
                Cancelled
              </span>
            </p>
            <WhatThisMeans booking={booking} />
            <div className="mt-8 flex flex-col justify-center gap-3 md:flex-row">
              {isFollowUp(booking) ? (
                <ButtonLink href={CONTACT_HREF} className="px-8">
                  Contact us
                </ButtonLink>
              ) : (
                <ButtonLink href={bookAgainHref(booking)} className="px-8">
                  <CalendarIcon className="size-5" />
                  Book a new time
                </ButtonLink>
              )}
              <ButtonLink href={CONSULTATIONS_HREF} variant="secondary" className="px-8">
                Back to consultations
              </ButtonLink>
            </div>
            <p className="mt-5 flex items-center justify-center gap-2 text-caption text-muted">
              <MailIcon className="size-4 shrink-0" />
              Confirmation sent to {maskEmail(account.email)}
            </p>
          </div>
        );
      }}
    </ChangePage>
  );
}
