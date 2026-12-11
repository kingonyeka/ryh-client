'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  createCheckout,
  formatPrice,
  OrderSummary,
  OrderSummarySkeleton,
  ORIGIN_PARAM,
  PayCard,
  payInstallment,
  PaymentNotOpenableError,
  PriceProblem,
  PROFILE_ORIGIN,
  usePayment,
} from '@/features/checkout';

import { useBooking } from '../hooks/useBookingData';
import { useHoldSeconds } from '@/hooks/useHoldSeconds';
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
import { PaymentNotReady } from './PaymentNotReady';

const FIRST_INSTALLMENT = 1;
const CONTACT_HREF = '/contact';

type PaymentScreenProps = {
  /** The booking to pay for; otherwise `?booking=`. */
  bookingId?: string;
  /**
   * A call the care team booked and sent a payment link for (`/consultations/:id/pay`): no Back
   * to the details, and a link that expires rather than a time to pick again.
   */
  isStaffBooked?: boolean;
};

/** 13 Pay securely, and 50 Payment declined (`?declined=1&order=`). */
export function PaymentScreen({
  bookingId: bookingIdProp,
  isStaffBooked = false,
}: PaymentScreenProps) {
  const searchParams = useSearchParams();
  const bookingId = bookingIdProp ?? searchParams.get(BOOKING_PARAM) ?? undefined;
  const orderId = searchParams.get(ORDER_PARAM) ?? undefined;
  const isDeclined = Boolean(orderId) && searchParams.get(DECLINED_PARAM) === '1';
  const isFromProfile = searchParams.get(ORIGIN_PARAM) === PROFILE_ORIGIN;

  const booking = useBooking(bookingId);
  const held = booking.data?.status === 'held' ? booking.data : undefined;
  const { secondsLeft, isExpired } = useHoldSeconds(held?.hold?.expiresAt);
  const isHeld = Boolean(held) && !isExpired;
  const { products, product, country, quote } = usePaymentQuote(booking.data);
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
  const credits = product?.creditFor?.includes(RESET_SLUG) && quote.data && !isDeclined;
  const { date, time, zone } = data.local;

  return (
    <PayCard
      title={isDeclined ? 'Payment declined' : 'Pay securely'}
      subtitle={
        isDeclined
          ? "Your time is still held. Let's try again."
          : isStaffBooked
            ? `Your care team booked this ${data.visitType.shortName} with Dr. Dieter for you`
            : `${data.visitType.shortName} with Dr. Dieter`
      }
      hold={{ label: 'Time held', secondsLeft: isHeld ? (secondsLeft ?? null) : null }}
      isDeclined={isDeclined}
      summary={
        products.isError ? (
          <PriceProblem reason="error" onRetry={() => void products.refetch()} />
        ) : products.isSuccess && checkout && !product && !isDeclined ? (
          <PriceProblem reason="unavailable" />
        ) : quote.isError ? (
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
          <OrderSummary
            title={`${data.visitType.shortName} · ${price}`}
            subtitle={`${date} · ${time} ${zone} · ${data.visitType.minutes} min`}
            currency={quote.data.currency}
            tone={isDeclined ? 'grey' : 'peach'}
            details={{
              lines: quote.data.items.map((item) => ({
                label: item.name,
                amount: item.unitAmount,
              })),
              credit: quote.data.credit?.applied ?? 0,
              dueToday: quote.data.dueToday,
              footnote: `Video call with Dr. Dieter · ${data.visitType.minutes} min · ${zone}`,
            }}
          />
        ) : (
          <OrderSummarySkeleton />
        )
      }
      notices={
        !isHeld && isStaffBooked ? (
          <Alert tone="warning" title="This payment link has expired">
            The time is no longer held for you. Please{' '}
            <Link href={CONTACT_HREF} className="font-bold underline">
              contact your care team
            </Link>{' '}
            for a new link. You weren&apos;t charged.
          </Alert>
        ) : !isHeld ? (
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
        )
      }
      note={
        credits && (
          <>
            <strong>{price} credited</strong> toward the 12-week program if you enroll within{' '}
            {CREDIT_DAYS} days.
          </>
        )
      }
      price={price}
      provider={quote.data?.provider}
      payment={payment}
      canPay={isHeld && Boolean(checkout) && Boolean(quote.data)}
      back={isStaffBooked ? undefined : { href: detailsHref }}
    />
  );
}
