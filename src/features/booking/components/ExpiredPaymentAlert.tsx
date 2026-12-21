'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

import { holdSameTimeAgain } from '../resume-payment';
import type { Booking } from '../schemas';

type ExpiredPaymentAlertProps = {
  pickAgainHref: string;
  isCourse: boolean;
  /** A consultation's booking: offers the same time again. */
  booking: Booking | undefined;
};

/** The checkout ran out before it was paid. Nothing was charged. */
export function ExpiredPaymentAlert({
  pickAgainHref,
  isCourse,
  booking,
}: ExpiredPaymentAlertProps) {
  const router = useRouter();
  // "Same time if free" (flow decision): holds it again with their details, or opens the picker.
  const sameTime = useMutation({
    mutationFn: (expired: Booking) => holdSameTimeAgain(expired),
    onSuccess: (href) => router.push(href),
  });

  return (
    <Alert tone="warning" title="This payment wasn't finished">
      Nothing was charged.{' '}
      <Link href={pickAgainHref} className="font-bold underline">
        {isCourse ? 'Back to the course' : 'Pick a time again'}
      </Link>
      {isCourse ? '.' : ' to book.'}
      {booking && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 flex"
          isLoading={sameTime.isPending}
          loadingLabel="Holding it…"
          onClick={() => sameTime.mutate(booking)}
        >
          Book the same time again
        </Button>
      )}
      {sameTime.isError && (
        <p className="mt-2 text-caption">We couldn&apos;t hold that time. Please pick one.</p>
      )}
    </Alert>
  );
}
