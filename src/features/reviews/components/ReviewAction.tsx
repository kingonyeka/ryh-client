'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { StarIcon } from '@/components/ui/icons';
import { reviewHref } from '@/features/consultations';
import { useAccount } from '@/hooks/useAccount';

import { useBookingReview } from '../hooks/useReview';

/** C·A1's header, once the visit has taken place: "Rate your consultation", or "Edit your review". */
export function ReviewAction({ bookingId }: { bookingId: string }) {
  const account = useAccount();
  const review = useBookingReview(bookingId, Boolean(account.data));
  if (!review.data?.canReview) return null;
  const hasReview = Boolean(review.data.review);

  return (
    <ButtonLink
      href={reviewHref(bookingId)}
      variant={hasReview ? 'secondary' : 'primary'}
      size="md"
      className="px-6"
    >
      <StarIcon className="size-5" />
      {hasReview ? 'Edit your review' : 'Rate your consultation'}
    </ButtonLink>
  );
}
