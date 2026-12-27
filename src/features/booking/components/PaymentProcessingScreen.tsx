'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ClockIcon, LockIcon, PlayCircleIcon, ShieldIcon } from '@/components/ui/icons';
import {
  countDecline,
  currentAmount,
  formatPrice,
  OrderSummary,
  OrderSummarySkeleton,
  PaymentFrame,
  PaymentSteps,
  type StepState,
} from '@/features/checkout';
import { ENROLL_ROUTES } from '@/features/enrollment';
import { courseHref, unlockedHref } from '@/features/learning';

import { usePaymentProgress, type PaymentPhase } from '../hooks/usePaymentProgress';
import { BOOKING_ROUTES, ORDER_PARAM, TYPE_PARAM } from '../links';
import { courseOf, orderHref, pageAfterPayment } from '../payment-routes';
import { ExpiredPaymentAlert } from './ExpiredPaymentAlert';

/** Past this, say it's taking longer (still polling). */
export const SLOW_AFTER_MS = 60_000;
/**
 * Paid, but the time (or place) isn't confirmed yet: after this the confirmation page takes over
 * and keeps checking, so nobody is left watching this page spin (newest fixes).
 */
export const HAND_OVER_AFTER_MS = 10_000;

/** Checking has ended without the confirmation: nothing on the page should still spin. */
const STOPPED: ReadonlySet<PaymentPhase> = new Set(['error', 'expired', 'conflict']);

function stepStates(phase: PaymentPhase): [StepState, StepState, StepState] {
  if (phase === 'reserving') return ['done', 'done', 'active'];
  if (phase === 'confirmed') return ['done', 'done', 'done'];
  if (phase === 'conflict') return ['done', 'done', 'stopped'];
  if (phase === 'error' || phase === 'expired') return ['done', 'stopped', 'next'];
  return ['done', 'active', 'next'];
}

/** 13b: back from the provider (`/checkout/complete?order=`); confirms the payment, then the time. */
export function PaymentProcessingScreen() {
  const router = useRouter();
  const orderId = useSearchParams().get(ORDER_PARAM) ?? undefined;
  const { order, booking, place, phase } = usePaymentProgress(orderId);
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  // A course's first payment is followed on its own page (BC·07–09), in the course's frame.
  const firstCoursePayment =
    order.data && order.data.payments.length === 0 ? courseOf(order.data) : undefined;
  useEffect(() => {
    if (!order.data || !firstCoursePayment) return;
    const params = new URLSearchParams({ [ORDER_PARAM]: order.data.id });
    router.replace(`${unlockedHref(firstCoursePayment)}?${params.toString()}`);
  }, [firstCoursePayment, order.data, router]);

  useEffect(() => {
    if (!order.data || firstCoursePayment) return;
    if (phase !== 'confirmed' && phase !== 'declined') return;
    const outcome = phase === 'confirmed' ? 'paid' : 'declined';
    if (outcome === 'declined') countDecline(order.data.id);
    router.replace(pageAfterPayment(order.data, outcome) ?? orderHref(order.data.id));
  }, [phase, order.data, router, firstCoursePayment]);

  const paidPage =
    phase === 'reserving' && order.data
      ? (pageAfterPayment(order.data, 'paid') ?? orderHref(order.data.id))
      : undefined;
  useEffect(() => {
    if (!paidPage) return;
    const timer = setTimeout(() => router.replace(paidPage), HAND_OVER_AFTER_MS);
    return () => clearTimeout(timer);
  }, [paidPage, router]);

  const [paidStep, paymentStep, reserveStep] = stepStates(phase);
  const isStopped = STOPPED.has(phase);
  const amount = order.data ? formatPrice(currentAmount(order.data), order.data.currency) : '';
  const course = order.data ? courseOf(order.data) : undefined;
  const pickAgainHref = course
    ? courseHref(course)
    : place
      ? ENROLL_ROUTES.cohort
      : `${BOOKING_ROUTES.time}?${TYPE_PARAM}=${booking.data?.visitType.key ?? 'fit'}`;

  return (
    <PaymentFrame>
      <div className="flex flex-col items-start gap-4 md:items-center md:text-center">
        <span className="relative flex size-22 items-center justify-center">
          <span className="absolute inset-0 rounded-full border-8 border-slate-200" />
          {!isStopped && (
            <span className="absolute inset-0 animate-spin rounded-full border-8 border-transparent border-t-primary border-r-primary motion-reduce:animate-none" />
          )}
          <LockIcon className="size-6 text-primary" />
        </span>
        <h1 className="text-h2 text-heading md:text-h1">
          {isStopped ? 'About your payment' : 'Processing your payment'}
        </h1>
        {!isStopped && (
          <p className="text-body-md text-muted md:max-w-100">
            This usually takes a few seconds. Please don&apos;t close or refresh this page.
          </p>
        )}
      </div>

      {phase === 'error' && (
        <Alert tone="error" title="We couldn't find your payment">
          If you paid, we&apos;ll email your confirmation.{' '}
          <Link href="/contact" className="font-bold underline">
            Contact us
          </Link>{' '}
          if it doesn&apos;t arrive.
          <Button
            variant="secondary"
            size="sm"
            className="mt-3 flex"
            isLoading={order.isFetching}
            loadingLabel="Checking again…"
            onClick={() => void order.refetch()}
          >
            Check again
          </Button>
        </Alert>
      )}
      {phase === 'expired' && (
        <ExpiredPaymentAlert
          pickAgainHref={pickAgainHref}
          isCourse={Boolean(course)}
          booking={!course && !place ? booking.data : undefined}
        />
      )}
      {phase === 'conflict' && (
        <Alert tone="error" title="That time was taken while you paid">
          We&apos;ll refund you in full, usually within 5 to 10 days.{' '}
          <Link href={pickAgainHref} className="font-bold underline">
            Pick another time
          </Link>
          .
        </Alert>
      )}
      {isSlow && (phase === 'confirming' || phase === 'reserving') && (
        <Alert tone="info" title="This is taking longer than usual">
          You can close this page: we&apos;ll email you as soon as your{' '}
          {course ? 'course is unlocked' : 'booking is confirmed'}.
        </Alert>
      )}

      {order.data && course ? (
        <OrderSummary
          title={`${order.data.lines[0]?.name ?? 'Your course'} · ${amount}`}
          subtitle="Lifetime access · learn at your own pace"
          icon={PlayCircleIcon}
          currency={order.data.currency}
          tone="grey"
        />
      ) : order.data && place ? (
        <OrderSummary
          title={`${order.data.lines[0]?.name ?? '12-Week Metabolic Reset'} · ${amount}`}
          subtitle="Live group coaching with Dr. Dieter"
          currency={order.data.currency}
          tone="grey"
        />
      ) : booking.data && order.data ? (
        <OrderSummary
          title={`${booking.data.visitType.shortName} · ${amount}`}
          subtitle={`${booking.data.local.date} · ${booking.data.local.time} ${booking.data.local.zone} · ${booking.data.visitType.minutes} min · Dr. Dieter`}
          currency={order.data.currency}
          tone="grey"
        />
      ) : (
        phase !== 'error' && <OrderSummarySkeleton />
      )}

      <PaymentSteps
        steps={[
          { label: 'Payment details received', state: paidStep },
          {
            label: amount ? `Confirming your ${amount} payment` : 'Confirming your payment',
            state: paymentStep,
          },
          {
            label: course
              ? 'Unlocking your course'
              : place
                ? 'Reserving your place in the cohort'
                : 'Reserving your time with Dr. Dieter',
            state: reserveStep,
          },
        ]}
      />

      {/* Not a button: nothing to press while the payment is confirmed (13b draws it outlined). */}
      {!isStopped && (
        <p className="flex h-12 items-center justify-center rounded-md border border-navy-500 text-body-md font-bold text-heading">
          Processing…
        </p>
      )}

      <div className="flex flex-col gap-3 text-caption text-muted md:flex-row md:justify-between">
        {course || isStopped ? (
          <span />
        ) : (
          <p className="flex items-center gap-2">
            <ClockIcon className="size-4" />
            Your {place ? 'place' : 'time'} stays held while we confirm
          </p>
        )}
        <p className="flex items-center gap-2">
          <ShieldIcon className="size-4 text-success-500" />
          Processed securely · encrypted end to end
        </p>
      </div>
    </PaymentFrame>
  );
}
