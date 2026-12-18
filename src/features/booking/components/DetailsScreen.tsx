'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { ORIGIN_PARAM, PROFILE_ORIGIN } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import { useBooking } from '../hooks/useBookingData';
import { useHoldSeconds } from '@/hooks/useHoldSeconds';
import { BOOKING_PARAM, BOOKING_ROUTES, LEGAL_LINKS, TYPE_PARAM, bookingStepHref } from '../links';

import { BookingNotFound, isBookingNotFound } from './BookingNotFound';
import { BookingSummaryBar } from './BookingSummaryBar';
import { DetailsForm } from './DetailsForm';

const LEGAL_LINK_CLASSES =
  'font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

// Full name, email and phone.
const DETAIL_FIELDS = 3;

function DetailsSkeleton() {
  return (
    <SkeletonGroup label="Loading your booking" className="flex flex-col gap-5">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 md:h-14 md:py-0">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <Skeleton className="h-4 flex-1 rounded-sm md:max-w-100" />
        <Skeleton className="hidden h-8 w-28 rounded-full md:block" />
      </div>
      <div className="rounded-lg border border-border bg-background p-4 md:p-10">
        <Skeleton className="h-8 w-48 md:h-10" />
        <Skeleton className="mt-3 h-5 w-4/5 rounded-sm md:w-96" />
        <div className="mt-7 flex flex-col gap-5">
          {Array.from({ length: DETAIL_FIELDS }, (_, index) => (
            <div key={index}>
              <Skeleton className="h-4 w-24 rounded-sm" />
              <Skeleton className="mt-2 h-12 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-7 h-18 w-full md:max-w-130" />
        <div className="mt-7 flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:justify-between">
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 w-full md:w-48" />
        </div>
      </div>
    </SkeletonGroup>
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
    if (isBookingNotFound(booking.error)) {
      return (
        <BookingNotFound
          returnTo={bookingStepHref(
            BOOKING_ROUTES.details,
            { [BOOKING_PARAM]: bookingId },
            isFromProfile,
          )}
        />
      );
    }
    if (booking.isLoadingError) {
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
          .
        </p>
      </div>
    </div>
  );
}
