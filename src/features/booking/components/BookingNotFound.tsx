'use client';

import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { useAccount } from '@/hooks/useAccount';
import { getErrorCode } from '@/lib/api-client';
import { SIGNED_OUT_ROUTE } from '@/lib/auth';
import { withNext } from '@/lib/next-path';

import { BOOKING_ROUTES } from '../links';

const BOOKING_NOT_FOUND = 'booking_not_found';
const LINK_CLASSES = 'font-bold underline';

/** The API's answer for a booking that's gone, or that belongs to someone else. */
export function isBookingNotFound(error: unknown) {
  return getErrorCode(error) === BOOKING_NOT_FOUND;
}

type BookingNotFoundProps = {
  /** This page, to come back to after logging in. */
  returnTo: string;
  /** The care team booked it, so they send a new link: no time to pick. */
  isStaffBooked?: boolean;
};

/** Not a connection problem, so no "Try again": says how to get to the booking instead. */
export function BookingNotFound({ returnTo, isStaffBooked = false }: BookingNotFoundProps) {
  const { data: account } = useAccount();

  return (
    <Alert tone="warning" title="We couldn't find this booking">
      {account ? (
        <p>It may have been made with a different account.</p>
      ) : (
        <p>
          If you booked with an account,{' '}
          <Link href={withNext(SIGNED_OUT_ROUTE, returnTo)} className={LINK_CLASSES}>
            log in
          </Link>{' '}
          to see it.
          {!isStaffBooked && ' If you booked without one, go back to the tab you booked in.'}
        </p>
      )}
      <p className="mt-2">
        {isStaffBooked ? (
          <>
            You can also{' '}
            <Link href="/contact" className={LINK_CLASSES}>
              ask your care team
            </Link>{' '}
            for a new link.
          </>
        ) : (
          <>
            You can also{' '}
            <Link href={BOOKING_ROUTES.time} className={LINK_CLASSES}>
              pick a new time
            </Link>
            .
          </>
        )}
      </p>
    </Alert>
  );
}
