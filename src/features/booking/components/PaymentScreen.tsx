'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import {
  chargeFromOrder,
  chargeFromQuote,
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
  useOpenOrder,
  usePayment,
  useDeclineCount,
  useRememberOrder,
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
import { isBookingNotFound } from './BookingNotFound';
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
  const { openOrderId, order, isChecking } = useOpenOrder(orderId);
  const rememberOrder = useRememberOrder();
  const isDeclined = Boolean(openOrderId) && searchParams.get(DECLINED_PARAM) === '1';
  const declines = useDeclineCount(openOrderId);
  const isFromProfile = searchParams.get(ORIGIN_PARAM) === PROFILE_ORIGIN;

  const booking = useBooking(bookingId);
  const held = booking.data?.status === 'held' ? booking.data : undefined;
  const { secondsLeft, isExpired } = useHoldSeconds(held?.hold?.expiresAt);
  const isHeld = Boolean(held) && !isExpired;
  const { products, product, country, quote } = usePaymentQuote(booking.data);
  const checkout = booking.data?.checkout;

  const payment = usePayment(async (idempotencyKey) => {
    if (openOrderId) return payInstallment(openOrderId, FIRST_INSTALLMENT, idempotencyKey);
    if (!checkout || !product) throw new PaymentNotOpenableError();
    const result = await createCheckout(
      {
        country,
        items: [{ productId: product.id, metadata: checkout.metadata }],
        guest: checkout.guest,
      },
      idempotencyKey,
    );
    rememberOrder(result.order);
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
  if (booking.isPending || isChecking) return <PaymentNotReady reason="loading" />;
  if (isBookingNotFound(booking.error)) {
    const returnTo = isStaffBooked
      ? `/consultations/${encodeURIComponent(bookingId)}/pay`
      : bookingStepHref(BOOKING_ROUTES.payment, { [BOOKING_PARAM]: bookingId }, isFromProfile);
    return <PaymentNotReady reason="not-found" returnTo={returnTo} isStaffBooked={isStaffBooked} />;
  }
  if (booking.isError) {
    return <PaymentNotReady reason="error" onRetry={() => void booking.refetch()} />;
  }

  const data = booking.data;
  const charge = order ? chargeFromOrder(order) : quote.data && chargeFromQuote(quote.data);
  const price = charge ? formatPrice(charge.dueToday, charge.currency) : '';
  const credits = product?.creditFor?.includes(RESET_SLUG) && charge && !isDeclined;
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
      declined={{
        declines,
        // A call the care team booked keeps its time: there's nothing else to pick here.
        change: isStaffBooked ? undefined : { href: timeHref, label: 'Choose another time' },
      }}
      summary={
        charge ? (
          <OrderSummary
            title={`${data.visitType.shortName} · ${price}`}
            subtitle={`${date} · ${time} ${zone} · ${data.visitType.minutes} min`}
            currency={charge.currency}
            tone={isDeclined ? 'grey' : 'peach'}
            details={{
              lines: charge.lines,
              credit: charge.credit,
              dueToday: charge.dueToday,
              footnote: `Video call with Dr. Dieter · ${data.visitType.minutes} min · ${zone}`,
            }}
          />
        ) : products.isError ? (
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
        ) : (
          <OrderSummarySkeleton />
        )
      }
      notices={
        !isHeld && payment.embedded ? (
          // Stripe's form outlives the hold, and a payment made in it still counts.
          <Alert tone="warning" title="We're no longer holding this time">
            You can still finish paying now. If someone else took the time first, the care team
            refunds you in full.
          </Alert>
        ) : !isHeld && isStaffBooked ? (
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
      payment={payment}
      canPay={isHeld && Boolean(checkout) && Boolean(charge)}
      back={isStaffBooked ? undefined : { href: detailsHref }}
    />
  );
}
