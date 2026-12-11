import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

const CONTACT_HREF = '/contact';

type PriceProblemProps =
  /** The products or price didn't load: offer to try again. */
  | { reason: 'error'; onRetry: () => void }
  /** The catalogue has no product for this: nothing to pay for online right now. */
  | { reason: 'unavailable' };

/**
 * Not designed: shown in the order summary's place when there's no price to show, so the page
 * never sits on a loading shimmer and a greyed-out Pay button with no explanation.
 */
export function PriceProblem(props: PriceProblemProps) {
  if (props.reason === 'unavailable') {
    return (
      <Alert tone="warning" title="This can't be paid for online right now">
        Please{' '}
        <Link href={CONTACT_HREF} className="font-bold underline">
          contact us
        </Link>{' '}
        and we&apos;ll help you finish your booking.
      </Alert>
    );
  }
  return (
    <Alert tone="error" title="We couldn't load the price">
      <p>Please check your connection and try again.</p>
      <Button variant="secondary" size="sm" className="mt-3" onClick={props.onRetry}>
        Try again
      </Button>
    </Alert>
  );
}
