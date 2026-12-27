'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { InfoIcon, ShieldIcon } from '@/components/ui/icons';
import {
  BOOK_HREF,
  CardFormSkeleton,
  chargeFromOrder,
  chargeFromQuote,
  createCheckout,
  DeclinedNotice,
  HoldChip,
  OPTION_PARAM,
  ORIGIN_PARAM,
  payInstallment,
  PaymentNotOpenableError,
  PayPage,
  PriceProblem,
  PROFILE_ORIGIN,
  StripePanel,
  useDeclineCount,
  useOpenOrder,
  usePayment,
  useRememberOrder,
} from '@/features/checkout';
import { useHoldSeconds } from '@/hooks/useHoldSeconds';

import { useBooking } from '../hooks/useBookingData';
import { usePaymentQuote } from '../hooks/usePaymentQuote';
import {
  BOOKING_PARAM,
  BOOKING_ROUTES,
  bookingStepHref,
  DECLINED_PARAM,
  ORDER_PARAM,
  TYPE_PARAM,
} from '../links';
import { RESET_SLUG } from '../options';
import { CheckSummary } from './CheckSummary';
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

/** BK·04/05 Check and pay, and a declined card (`?declined=1&order=`). */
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
  const typeHref = bookingStepHref(
    BOOK_HREF,
    { [OPTION_PARAM]: booking.data?.visitType.key },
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
  const hasCredit = Boolean(product?.creditFor?.includes(RESET_SLUG)) && !isDeclined;
  const canPay = isHeld && Boolean(checkout) && Boolean(charge);
  const priceProblem = charge ? undefined : products.isError ? (
    <PriceProblem reason="error" onRetry={() => void products.refetch()} />
  ) : products.isSuccess && checkout && !product && !isDeclined ? (
    <PriceProblem reason="unavailable" />
  ) : quote.isError ? (
    <PriceProblem reason="error" onRetry={() => void quote.refetch()} />
  ) : undefined;

  const holdNotice =
    !isHeld && payment.embedded ? (
      // Stripe's form outlives the hold, and a payment made in it still counts.
      <Alert tone="warning" title="We're no longer holding this time">
        You can still finish paying now. If someone else took the time first, the care team refunds
        you in full.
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
    );

  return (
    <PayPage
      variant="booking"
      back={isStaffBooked ? undefined : { href: detailsHref, label: 'Back to your details' }}
      title={isDeclined ? 'Payment declined' : 'Check and pay'}
      lead={
        isDeclined
          ? "Your time is still held. Let's try again."
          : isStaffBooked
            ? `Your care team booked this ${data.visitType.shortName} with Dr. Dieter for you.`
            : 'Make sure everything is right. You can still change the type or time.'
      }
      titleAside={
        <HoldChip secondsLeft={isHeld ? (secondsLeft ?? null) : null} label="Time held" />
      }
      notices={
        (isDeclined || holdNotice || priceProblem) && (
          <>
            {isDeclined && (
              <DeclinedNotice
                declines={declines}
                // A call the care team booked keeps its time: there's nothing else to pick here.
                change={
                  isStaffBooked ? undefined : { href: timeHref, label: 'Choose another time' }
                }
              />
            )}
            {holdNotice}
            {priceProblem}
          </>
        )
      }
      summary={
        <CheckSummary
          booking={data}
          charge={charge}
          changeTypeHref={isStaffBooked ? undefined : typeHref}
          changeTimeHref={isStaffBooked ? undefined : timeHref}
          hasCredit={hasCredit}
        />
      }
      pay={
        <StripePanel
          title="Pay securely"
          payment={payment}
          canPay={canPay}
          notReady={
            isHeld && checkout && !priceProblem ? (
              <CardFormSkeleton />
            ) : (
              <p className="text-body text-muted">
                The card form opens here once your time is held and your details are in.
              </p>
            )
          }
          footer={
            <>
              <p className="flex items-start gap-3 rounded-md bg-surface p-3 text-caption text-muted">
                <InfoIcon className="mt-0.5 size-4 shrink-0" />
                The amount here always matches your summary. If your card is in another currency,
                your bank converts it.
              </p>
              <p className="flex items-center justify-center gap-2 text-caption text-muted">
                <ShieldIcon className="size-4" />
                Processed by Stripe · encrypted end to end
              </p>
            </>
          }
        />
      }
    />
  );
}
