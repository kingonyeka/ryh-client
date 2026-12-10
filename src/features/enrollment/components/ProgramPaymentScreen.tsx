'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  createCheckout,
  formatPrice,
  OrderSummary,
  PayCard,
  PaymentFrame,
  PaymentNotOpenableError,
  payInstallment,
  usePayment,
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
  const isDeclined = Boolean(orderId) && searchParams.get('declined') === '1';

  const account = useAccount();
  const isMember = Boolean(account.data);
  const me = useCoachingMe({ isEnabled: isMember });
  const cohorts = useCohorts(isMember);
  const { product, country, quote } = useProgramQuote(plan);
  const hold = me.data?.hold?.holdId === holdId ? me.data?.hold : null;
  const { secondsLeft, isExpired } = useHoldSeconds(hold?.expiresAt);
  const isHeld = Boolean(hold) && !isExpired;
  const cohort = cohorts.data?.find((item) => item.id === hold?.cohortId);

  useEffect(() => {
    if (account.isSuccess && !account.data) router.replace(SIGN_UP_FIRST);
  }, [account.isSuccess, account.data, router]);

  const payment = usePayment(async (idempotencyKey) => {
    if (isDeclined && orderId) return payInstallment(orderId, FIRST_INSTALLMENT, idempotencyKey);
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
    return result.payment;
  });

  async function goBack() {
    // Back lets the place go, so someone else can have it.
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
  if (me.isPending || !isMember) {
    return (
      <PaymentFrame>
        <div role="status" aria-label="Loading your payment" className="flex flex-col gap-5">
          <Skeleton className="h-12 w-60" />
          <Skeleton className="h-16" />
          <Skeleton className="h-12" />
        </div>
      </PaymentFrame>
    );
  }

  const title = product?.name ?? '12-Week Metabolic Reset';
  const price = quote.data ? formatPrice(quote.data.dueToday, quote.data.currency) : '';
  const rest = quote.data?.schedule?.slice(1) ?? [];
  const cohortName = cohort ? `${cohort.name.split(' ')[0]} cohort` : 'your cohort';

  return (
    <PayCard
      title={isDeclined ? 'Payment declined' : 'Pay securely'}
      subtitle={
        isDeclined ? "Your place is still held. Let's try again." : `${title} · ${cohortName}`
      }
      hold={{ label: 'Place held', secondsLeft: isHeld ? (secondsLeft ?? null) : null }}
      isDeclined={isDeclined}
      summary={
        quote.data ? (
          <OrderSummary
            title={`${title} · ${price}`}
            subtitle={[
              cohort && `Starts ${formatShortStartDate(cohort.startsOn)}`,
              cohort?.schedule,
              '12 weeks',
            ]
              .filter(Boolean)
              .join(' · ')}
            currency={quote.data.currency}
            tone={isDeclined ? 'grey' : 'peach'}
            details={{
              lines: quote.data.items.map((item) => ({
                label: item.name,
                amount: item.unitAmount,
              })),
              credit: quote.data.credit?.applied ?? 0,
              dueToday: quote.data.dueToday,
              footnote:
                rest.length > 0
                  ? `Then ${rest.length} monthly payments of ${formatPrice(rest[0]?.amount ?? 0, quote.data.currency)}`
                  : undefined,
            }}
          />
        ) : quote.isError ? (
          <Alert tone="error" title="We couldn't load the price">
            Please check your connection and try again.
          </Alert>
        ) : (
          <Skeleton className="h-16" />
        )
      }
      notices={
        !isHeld && (
          <Alert tone="warning" title="Your place is no longer held">
            We hold a place for 15 minutes.{' '}
            <Link href={ENROLL_ROUTES.cohort} className="font-bold underline">
              Pick your start date again
            </Link>{' '}
            to carry on. You weren&apos;t charged.
          </Alert>
        )
      }
      note={!isDeclined && 'Full refund up to 7 days before your cohort starts.'}
      price={price}
      provider={quote.data?.provider}
      payment={payment}
      canPay={isHeld && Boolean(quote.data)}
      back={{ onClick: () => void goBack() }}
    />
  );
}
