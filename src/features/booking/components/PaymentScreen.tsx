'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon, DiscountIcon, LockIcon, ShieldIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  createCheckout,
  formatPrice,
  ORIGIN_PARAM,
  PaymentNotOpenableError,
  paymentErrorMessage,
  payInstallment,
  PROFILE_ORIGIN,
  StripeCheckout,
  usePayment,
} from '@/features/checkout';

import { useBooking } from '../hooks/useBookingData';
import { useHoldSeconds } from '../hooks/useHoldSeconds';
import { usePaymentQuote } from '../hooks/usePaymentQuote';
import {
  BOOKING_PARAM,
  BOOKING_ROUTES,
  bookingStepHref,
  DECLINED_PARAM,
  ORDER_PARAM,
  TYPE_PARAM,
} from '../links';
import { CREDIT_DAYS, RESET_SLUG } from '../options';
import { DeclinedNotice } from './DeclinedNotice';
import { PaymentFrame } from './PaymentFrame';
import { PaymentNotReady } from './PaymentNotReady';
import { HoldChip } from './HoldChip';
import { PaymentSummary } from './PaymentSummary';

const FIRST_INSTALLMENT = 1;
const PROVIDER_NAMES: Record<string, string> = { stripe: 'Stripe', paystack: 'Paystack' };

/** 13 Pay securely, and 50 Payment declined (`?declined=1&order=`). */
export function PaymentScreen() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get(BOOKING_PARAM) ?? undefined;
  const orderId = searchParams.get(ORDER_PARAM) ?? undefined;
  const isDeclined = Boolean(orderId) && searchParams.get(DECLINED_PARAM) === '1';
  const isFromProfile = searchParams.get(ORIGIN_PARAM) === PROFILE_ORIGIN;

  const booking = useBooking(bookingId);
  const held = booking.data?.status === 'held' ? booking.data : undefined;
  const { secondsLeft, isExpired } = useHoldSeconds(held?.hold?.expiresAt);
  const isHeld = Boolean(held) && !isExpired;
  const { product, country, quote } = usePaymentQuote(booking.data);
  const checkout = booking.data?.checkout;

  const payment = usePayment(async (idempotencyKey) => {
    if (isDeclined && orderId) return payInstallment(orderId, FIRST_INSTALLMENT, idempotencyKey);
    if (!checkout || !product) throw new PaymentNotOpenableError();
    const result = await createCheckout(
      {
        country,
        items: [{ productId: product.id, metadata: checkout.metadata }],
        guest: checkout.guest,
      },
      idempotencyKey,
    );
    return result.payment;
  });

  const timeHref = bookingStepHref(
    BOOKING_ROUTES.time,
    { [TYPE_PARAM]: booking.data?.visitType.key, [BOOKING_PARAM]: bookingId },
    isFromProfile,
  );
  const detailsHref = bookingStepHref(
    BOOKING_ROUTES.details,
    { [BOOKING_PARAM]: bookingId },
    isFromProfile,
  );

  if (!bookingId) return <PaymentNotReady reason="no-booking" />;
  if (booking.isPending) return <PaymentNotReady reason="loading" />;
  if (booking.isError) {
    return <PaymentNotReady reason="error" onRetry={() => void booking.refetch()} />;
  }

  const data = booking.data;
  const price = quote.data ? formatPrice(quote.data.dueToday, quote.data.currency) : '';
  const provider = quote.data ? PROVIDER_NAMES[quote.data.provider] : undefined;
  const credits = product?.creditFor?.includes(RESET_SLUG) && quote.data && !isDeclined;

  return (
    <PaymentFrame>
      <div className="flex flex-col-reverse items-start gap-4 md:flex-row md:justify-between">
        <div>
          <h1 className="text-h2 text-heading md:text-h1">
            {isDeclined ? 'Payment declined' : 'Pay securely'}
          </h1>
          <p className="mt-2 text-body-md text-muted">
            {isDeclined
              ? "Your time is still held. Let's try again."
              : `${data.visitType.shortName} with Dr. Dieter`}
          </p>
        </div>
        <HoldChip
          secondsLeft={isHeld ? (secondsLeft ?? null) : null}
          label="Time held"
          className="h-8"
        />
      </div>

      {isDeclined && <DeclinedNotice />}

      {quote.isError ? (
        <Alert tone="error" title="We couldn't load the price">
          <p>Please check your connection and try again.</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => void quote.refetch()}
          >
            Try again
          </Button>
        </Alert>
      ) : quote.data ? (
        <PaymentSummary
          booking={data}
          amount={quote.data.dueToday}
          currency={quote.data.currency}
          quote={quote.data}
          tone={isDeclined ? 'grey' : 'peach'}
        />
      ) : (
        <Skeleton className="h-16" />
      )}

      {!isHeld ? (
        <Alert tone="warning" title="Your hold ended">
          We held this time for 10 minutes.{' '}
          <Link href={timeHref} className="font-bold underline">
            Pick a time again
          </Link>{' '}
          to carry on. You weren&apos;t charged.
        </Alert>
      ) : (
        !checkout && (
          <Alert tone="warning" title="Add your details first">
            <Link href={detailsHref} className="font-bold underline">
              Add your details
            </Link>{' '}
            so we can confirm your booking.
          </Alert>
        )
      )}

      {credits && (
        <p className="flex items-start gap-3 rounded-md bg-warning-50 px-4 py-3 text-body-compact text-heading">
          <DiscountIcon className="mt-0.5 size-4 shrink-0" />
          <span>
            <strong>{price} credited</strong> toward the 12-week program if you enroll within{' '}
            {CREDIT_DAYS} days.
          </span>
        </p>
      )}

      {payment.isError && (
        <Alert tone="error" title="Your payment didn't start">
          {paymentErrorMessage(payment.error)}
        </Alert>
      )}

      {payment.embedded ? (
        <StripeCheckout {...payment.embedded} />
      ) : (
        <Button
          size="md"
          isFullWidth
          disabled={!isHeld || !checkout || !quote.data}
          isLoading={payment.isBusy}
          loadingLabel="Opening the payment…"
          onClick={() => payment.mutate()}
        >
          <LockIcon className="size-5" />
          {isDeclined ? 'Retry' : 'Pay'} {price}
        </Button>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Link
          href={detailsHref}
          className="flex items-center gap-2 self-start rounded-md text-body-md font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ArrowLeftIcon className="size-5" />
          Back
        </Link>
        <p className="flex items-center gap-2 text-caption text-muted">
          <ShieldIcon className="size-4 text-success-500" />
          {provider ? `Processed by ${provider}` : 'Processed securely'} · encrypted end to end
        </p>
      </div>
    </PaymentFrame>
  );
}
