import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { BOOK_CONSULTATION_HREF } from '@/features/checkout';

import type { MemberBooking } from '../schemas';
import { consultationHref, type VisitStatus } from '../visit-state';

const CONTACT_HREF = '/contact';
const LINK_CLASSES =
  'rounded-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

const bookAgain = (
  <Link href={BOOK_CONSULTATION_HREF} className={LINK_CLASSES}>
    Book a new time
  </Link>
);
const contactUs = (
  <Link href={CONTACT_HREF} className={LINK_CLASSES}>
    Contact us
  </Link>
);

/**
 * Not designed: a consultation that isn't coming up and has no report yet. What happened, and
 * what to do now.
 */
export function StatusNote({ booking, status }: { booking: MemberBooking; status: VisitStatus }) {
  switch (status) {
    case 'unpaid':
      return (
        <Alert tone="warning" title="This call isn't paid for yet">
          The time is held for you for now. Pay to keep it.
          <ButtonLink
            href={`${consultationHref(booking.id)}/pay`}
            size="sm"
            className="mt-3 flex w-fit"
          >
            Pay for this call
          </ButtonLink>
        </Alert>
      );
    case 'expired':
      return (
        <Alert tone="info" title="This time is no longer held">
          It wasn&apos;t paid for in time, so nothing was charged. {bookAgain}
        </Alert>
      );
    case 'cancelled':
      return (
        <Alert tone="info" title="This consultation was cancelled">
          If you were refunded, the money goes back to your card, usually within 5 to 10 days.{' '}
          {bookAgain}
        </Alert>
      );
    case 'conflict':
      return (
        <Alert tone="error" title="This time was taken while you paid">
          We&apos;re sorry. The care team will contact you to move it or refund you in full.{' '}
          {contactUs} if you haven&apos;t heard from us.
        </Alert>
      );
    case 'no-show':
      return (
        <Alert tone="info" title="We missed you">
          The call ended without you. {contactUs} if something went wrong, or pick another time.{' '}
          {bookAgain}
        </Alert>
      );
    case 'missed':
      return (
        <Alert tone="warning" title="We're sorry, this call didn't happen">
          The care team will contact you with a new time. {contactUs} if you haven&apos;t heard from
          us.
        </Alert>
      );
    default:
      return (
        <Alert tone="info" title="Your report is on its way">
          Dr. Dieter writes it after the call. We&apos;ll email you when it&apos;s ready to read
          here.
        </Alert>
      );
  }
}
