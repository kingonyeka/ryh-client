'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ORIGIN_PARAM, PROFILE_ORIGIN } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import { useBooking } from '../hooks/useBookingData';
import { useHoldSeconds } from '../hooks/useHoldSeconds';
import { BOOKING_PARAM, BOOKING_ROUTES, LEGAL_LINKS, TYPE_PARAM, bookingStepHref } from '../links';

import { BookingSummaryBar } from './BookingSummaryBar';
import { DetailsForm } from './DetailsForm';

const LEGAL_LINK_CLASSES =
  'font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function DetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading your booking" className="flex flex-col gap-5">
      <Skeleton className="h-14 rounded-lg" />
      <Skeleton className="h-150 rounded-lg" />
    </div>
  );
}

/** 12: "Your details" for a held booking (`?booking=`). */
export function DetailsScreen() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get(BOOKING_PARAM) ?? undefined;
  const isFromProfile = searchParams.get(ORIGIN_PARAM) === PROFILE_ORIGIN;
  const booking = useBooking(bookingId);
  const account = useAccount();
  const held = booking.data?.status === 'held' ? booking.data : undefined;
  const { secondsLeft, isExpired } = useHoldSeconds(held?.hold?.expiresAt);
  const isHeld = Boolean(held) && !isExpired;

  const timeHref = bookingStepHref(
    BOOKING_ROUTES.time,
    { [TYPE_PARAM]: booking.data?.visitType.key, [BOOKING_PARAM]: bookingId },
    isFromProfile,
  );

  function renderContent() {
    if (!bookingId) {
      return (
        <Alert tone="warning" title="Pick a time first">
          Your details go with a held time.{' '}
          <Link href={BOOKING_ROUTES.time} className="font-bold underline">
            Pick a time
          </Link>
          .
        </Alert>
      );
    }
    // The account answers fast for guests (no session), so both are awaited for the prefill.
    if (booking.isPending || account.isPending) return <DetailsSkeleton />;
    if (booking.isError) {
      return (
        <Alert tone="error" title="We couldn't load your booking">
          <p>Please check your connection and try again.</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => void booking.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }

    const { data } = booking;
    const member = account.data ?? null;
    return (
      <div className="flex flex-col gap-5">
        <BookingSummaryBar
          booking={data}
          secondsLeft={isHeld ? (secondsLeft ?? null) : null}
          changeHref={timeHref}
        />
        <div className="rounded-lg border border-border bg-background p-4 md:p-10">
          <h1 className="text-h2 text-heading md:text-h1">Your details</h1>
          <p className="mt-2 text-body-md text-muted">
            Just the basics so we can confirm your booking.
          </p>
          <DetailsForm
            bookingId={data.id}
            initialValues={{
              fullName: data.details.fullName ?? member?.fullName ?? '',
              email: data.details.email ?? member?.email ?? '',
              phone: data.details.phone ?? member?.phone ?? '',
            }}
            isGuest={!member}
            isHeld={isHeld}
            backHref={timeHref}
            changeHref={timeHref}
            paymentHref={bookingStepHref(
              BOOKING_ROUTES.payment,
              { [BOOKING_PARAM]: data.id },
              isFromProfile,
            )}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-6 pb-16 md:px-8 md:pt-10">
      <div className="mx-auto max-w-160">
        {renderContent()}
        <p className="mt-6 text-caption text-muted md:text-center">
          By continuing you agree to our{' '}
          <Link href={LEGAL_LINKS.terms} className={LEGAL_LINK_CLASSES}>
            Terms
          </Link>{' '}
          and{' '}
          <Link href={LEGAL_LINKS.privacy} className={LEGAL_LINK_CLASSES}>
            Privacy Policy
          </Link>
          . HIPAA-protected.
        </p>
      </div>
    </div>
  );
}
