'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  MailIcon,
  PartyPopperIcon,
} from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { formatPrice } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import { CONFIRMING_STATUSES, useConfirmedBooking } from '../hooks/useConfirmedBooking';
import { BOOKING_PARAM, BOOKING_ROUTES, TYPE_PARAM } from '../links';
import { maskEmail } from '@/lib/mask-email';
import { cn } from '@/lib/utils';
import { BookingSummaryAccordion } from './BookingSummaryAccordion';
import { Confetti } from './Confetti';

export const MAIL_LINKS = {
  gmail: 'https://mail.google.com',
  outlook: 'https://outlook.live.com/mail',
} as const;
const DASHBOARD_HREF = '/home';
const CONTACT_HREF = '/contact';

/** 14: paid and booked. Guests get a sign-in link by email; members go to their dashboard. */
export function BookedScreen() {
  const bookingId = useSearchParams().get(BOOKING_PARAM) ?? undefined;
  const { booking, order } = useConfirmedBooking(bookingId);
  const account = useAccount();
  const isMember = Boolean(account.data);

  function renderContent() {
    if (!bookingId || booking.isLoadingError) {
      return (
        <Alert tone="info" title="Your booking is confirmed by email" className="text-left">
          We email your booking details as soon as it&apos;s confirmed. Can&apos;t find them?{' '}
          <Link href={CONTACT_HREF} className="font-bold underline">
            Contact us
          </Link>
          .
        </Alert>
      );
    }
    if (booking.isPending || account.isPending) {
      return (
        <SkeletonGroup label="Loading your booking" className="flex flex-col gap-5">
          <Skeleton className="size-18 rounded-full md:mx-auto" />
          <Skeleton className="h-8 w-40 md:mx-auto" />
          <Skeleton className="h-10 w-4/5 md:mx-auto md:h-12" />
          <Skeleton className="h-5 w-full rounded-sm md:mx-auto md:w-3/4" />
          <Skeleton className="h-12 w-64 max-w-full md:mx-auto" />
          <Skeleton className="h-12 w-48 md:mx-auto" />
          <Skeleton className="h-16 w-full" />
        </SkeletonGroup>
      );
    }

    const data = booking.data;
    const paid = order.data ? formatPrice(order.data.total, order.data.currency) : undefined;
    const email = data.details.email ?? account.data?.email;
    if (data.status === 'conflict') {
      return (
        <Alert tone="error" title="That time was taken while you paid" className="text-left">
          We&apos;ll refund you in full, usually within 5 to 10 days.{' '}
          <Link
            href={`${BOOKING_ROUTES.time}?${TYPE_PARAM}=${data.visitType.key}`}
            className="font-bold underline"
          >
            Pick another time
          </Link>
          .
        </Alert>
      );
    }
    // Paid, and the time is still being confirmed: this page keeps checking (newest fixes).
    const isConfirming = CONFIRMING_STATUSES.has(data.status);
    return (
      <>
        <span
          className={cn(
            'flex size-18 items-center justify-center rounded-full bg-navy-100 text-navy-900 md:mx-auto',
            !isConfirming && 'motion-safe:animate-pop',
          )}
        >
          {isConfirming ? <ClockIcon className="size-9" /> : <PartyPopperIcon className="size-9" />}
        </span>
        {paid && (
          <p className="inline-flex items-center gap-2 self-start rounded-md bg-success-50 px-3 py-1 text-body-compact font-semibold text-success-800 md:self-center">
            <CheckCircleIcon className="size-4" />
            Payment received · {paid}
          </p>
        )}
        <h1 className="text-h2 text-heading md:text-tagline">
          {isConfirming ? 'Confirming your time' : "You're booked."}
          {!isMember && (
            <>
              <br />
              Check your email.
            </>
          )}
        </h1>
        {isConfirming && (
          <p role="status" className="text-body-lg text-foreground">
            Payment received. We&apos;re confirming your time with Dr. Dieter: this page updates by
            itself, and we&apos;ll email you as soon as it&apos;s confirmed.
          </p>
        )}
        {email && (
          <div className="flex flex-col gap-3 md:items-center">
            <p className="text-body-lg text-foreground">
              {isMember ? "We've emailed your confirmation to" : 'We sent a secure sign-in link to'}
            </p>
            <p className="inline-flex items-center gap-3 self-start rounded-md bg-slate-100 px-5 py-3 text-body-md font-bold text-heading md:self-center">
              <MailIcon className="size-5" />
              {maskEmail(email)}
            </p>
          </div>
        )}
        {isMember ? (
          <ButtonLink href={DASHBOARD_HREF} size="md" className="px-8 md:self-center">
            Go to my dashboard
            <ArrowRightIcon className="size-5" />
          </ButtonLink>
        ) : (
          <>
            <div className="flex flex-col gap-3 md:flex-row md:justify-center">
              <ButtonLink
                href={MAIL_LINKS.gmail}
                target="_blank"
                rel="noopener noreferrer"
                size="md"
                className="px-8"
              >
                Open Gmail
                <ArrowRightIcon className="size-5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </ButtonLink>
              <ButtonLink
                href={MAIL_LINKS.outlook}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="md"
                className="px-8"
              >
                Open Outlook
                <span className="sr-only"> (opens in a new tab)</span>
              </ButtonLink>
            </div>
            <p className="text-body-compact text-muted">
              Didn&apos;t get it? Check your spam folder, or{' '}
              <Link href={CONTACT_HREF} className="font-bold text-heading underline">
                contact us
              </Link>
              .
            </p>
          </>
        )}
        <BookingSummaryAccordion booking={data} paid={paid} />
      </>
    );
  }

  const status = booking.data?.status;
  const isCelebrating =
    status !== undefined && status !== 'conflict' && !CONFIRMING_STATUSES.has(status);

  return (
    <div className="relative px-6 pt-6 pb-16 md:px-8 md:pt-16">
      {isCelebrating && <Confetti />}
      <div className="relative mx-auto flex max-w-160 flex-col gap-5 rounded-lg border border-border bg-background p-4 md:items-stretch md:p-12 md:text-center">
        {renderContent()}
      </div>
    </div>
  );
}
