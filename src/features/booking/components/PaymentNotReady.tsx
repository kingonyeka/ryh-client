import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PaymentCardSkeleton, PaymentFrame } from '@/features/checkout';

import { BOOKING_ROUTES } from '../links';
import { BookingNotFound } from './BookingNotFound';

type PaymentNotReadyProps =
  | { reason: 'no-booking' }
  | { reason: 'loading' }
  | { reason: 'not-found'; returnTo: string; isStaffBooked?: boolean }
  | { reason: 'error'; onRetry: () => void };

/** 13 before there's a booking to pay for: none in the URL, still loading, missing, or failed. */
export function PaymentNotReady(props: PaymentNotReadyProps) {
  return (
    <PaymentFrame>
      {props.reason === 'no-booking' && (
        <Alert tone="warning" title="Pick a time first">
          <Link href={BOOKING_ROUTES.time} className="font-bold underline">
            Pick a time
          </Link>{' '}
          to book a consultation.
        </Alert>
      )}
      {props.reason === 'loading' && <PaymentCardSkeleton />}
      {props.reason === 'not-found' && (
        <BookingNotFound returnTo={props.returnTo} isStaffBooked={props.isStaffBooked} />
      )}
      {props.reason === 'error' && (
        <Alert tone="error" title="We couldn't load your booking">
          <p>Please check your connection and try again.</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={props.onRetry}>
            Try again
          </Button>
        </Alert>
      )}
    </PaymentFrame>
  );
}
