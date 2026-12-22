'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import {
  cancelOrder,
  chargeFromOrder,
  chargeFromQuote,
  createCheckout,
  formatPrice,
  OrderSummary,
  OrderSummarySkeleton,
  PayCard,
  payInstallment,
  PaymentCardSkeleton,
  PaymentFrame,
  PaymentNotOpenableError,
  PriceProblem,
  useOpenOrder,
  usePayment,
  useDeclineCount,
  useRememberOrder,
} from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';
import { useHoldSeconds } from '@/hooks/useHoldSeconds';

import { releasePlace } from '../api';
import { ENROLL_ROUTES, SIGN_UP_FIRST } from '../content';
import { formatShortStartDate } from '../format';
import { useCoachingMe, useCohorts, useProgramQuote } from '../hooks/useEnrollment';
import { PLANS, type Plan } from './PlanChoice';

const FIRST_INSTALLMENT = 1;

function planFrom(value: string | null): Plan {
  return value === String(PLANS.monthly) ? PLANS.monthly : PLANS.full;
}

/** S4 `/enroll/payment?hold=&plan=` (and 50's Retry with `&order=&declined=1`). */
export function ProgramPaymentScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const holdId = searchParams.get('hold') ?? undefined;
  const plan = planFrom(searchParams.get('plan'));
  const orderId = searchParams.get('order') ?? undefined;
  const { openOrderId, order, isChecking } = useOpenOrder(orderId);
  const rememberOrder = useRememberOrder();
  const isDeclined = Boolean(openOrderId) && searchParams.get('declined') === '1';
  const declines = useDeclineCount(openOrderId);

  const account = useAccount();
  const isMember = Boolean(account.data);
  const me = useCoachingMe({ isEnabled: isMember });
  const cohorts = useCohorts(isMember);
  const { products, product, country, quote } = useProgramQuote(plan);
  const hold = me.data?.hold?.holdId === holdId ? me.data?.hold : null;
  const { secondsLeft, isExpired } = useHoldSeconds(hold?.expiresAt);
  const isHeld = Boolean(hold) && !isExpired;
  const cohort = cohorts.data?.find((item) => item.id === hold?.cohortId);

  useEffect(() => {
    if (account.isSuccess && !account.data) router.replace(SIGN_UP_FIRST);
  }, [account.isSuccess, account.data, router]);

  const payment = usePayment(async (idempotencyKey) => {
    if (openOrderId) return payInstallment(openOrderId, FIRST_INSTALLMENT, idempotencyKey);
    if (!hold || !product) throw new PaymentNotOpenableError();
    const result = await createCheckout(
      {
        country,
        installments: plan,
        items: [
          {
            productId: product.id,
            metadata: { coachingHoldId: hold.holdId, cohortId: hold.cohortId },
          },
        ],
      },
      idempotencyKey,
    );
    rememberOrder(result.order);
    return result.payment;
  });

  async function goBack() {
    // Back lets the place go, so someone else can have it. The unpaid order goes too: until then
    // it keeps the member's credit, and the next price would be without it.
    if (openOrderId) await cancelOrder(openOrderId).catch(() => undefined);
    if (holdId && isHeld) await releasePlace(holdId).catch(() => undefined);
    router.push(ENROLL_ROUTES.cohort);
  }

  if (!holdId) {
    return (
      <PaymentFrame>
        <Alert tone="warning" title="Pick your start date first">
          <Link href={ENROLL_ROUTES.cohort} className="font-bold underline">
            Pick a start date
          </Link>{' '}
          to join the program.
        </Alert>
      </PaymentFrame>
    );
  }
  if (me.isPending || !isMember || isChecking) {
    return (
      <PaymentFrame>
        <PaymentCardSkeleton />
      </PaymentFrame>
    );
  }

  const title = product?.name ?? '12-Week Metabolic Reset';
  const charge = order ? chargeFromOrder(order) : quote.data && chargeFromQuote(quote.data);
  const price = charge ? formatPrice(charge.dueToday, charge.currency) : '';
  const later = charge?.later ?? [];
  const cohortName = cohort ? `${cohort.name.split(' ')[0]} cohort` : 'your cohort';

  return (
    <PayCard
      title={isDeclined ? 'Payment declined' : 'Pay securely'}
      subtitle={
        isDeclined ? "Your place is still held. Let's try again." : `${title} · ${cohortName}`
      }
      hold={{ label: 'Place held', secondsLeft: isHeld ? (secondsLeft ?? null) : null }}
      isDeclined={isDeclined}
      declined={{
        declines,
        change: { href: ENROLL_ROUTES.cohort, label: 'Choose another start date' },
      }}
      summary={
        charge ? (
          <OrderSummary
            title={`${title} · ${price}`}
            subtitle={[
              cohort && `Starts ${formatShortStartDate(cohort.startsOn)}`,
              cohort?.schedule,
              '12 weeks',
            ]
              .filter(Boolean)
              .join(' · ')}
            currency={charge.currency}
            tone={isDeclined ? 'grey' : 'peach'}
            details={{
              lines: charge.lines,
              credit: charge.credit,
              dueToday: charge.dueToday,
              footnote:
                later.length > 0
                  ? `Then ${later.length} monthly payments of ${formatPrice(later[0] ?? 0, charge.currency)}`
                  : undefined,
            }}
          />
        ) : products.isError ? (
          <PriceProblem reason="error" onRetry={() => void products.refetch()} />
        ) : products.isSuccess && !product && !isDeclined ? (
          <PriceProblem reason="unavailable" />
        ) : quote.isError ? (
          <PriceProblem reason="error" onRetry={() => void quote.refetch()} />
        ) : (
          <OrderSummarySkeleton />
        )
      }
      notices={
        !isHeld &&
        (payment.embedded ? (
          // Stripe's form outlives the hold, and a payment made in it still gets the place.
          <Alert tone="warning" title="The 15 minutes are up">
            You can still finish paying now, and your place is confirmed when it goes through.
          </Alert>
        ) : (
          <Alert tone="warning" title="Your place is no longer held">
            We hold a place for 15 minutes.{' '}
            <Link href={ENROLL_ROUTES.cohort} className="font-bold underline">
              Pick your start date again
            </Link>{' '}
            to carry on. You weren&apos;t charged.
          </Alert>
        ))
      }
      note={!isDeclined && 'Full refund up to 7 days before your cohort starts.'}
      price={price}
      payment={payment}
      canPay={isHeld && Boolean(charge)}
      back={{ onClick: () => void goBack() }}
    />
  );
}
