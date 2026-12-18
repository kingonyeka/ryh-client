'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { PlayCircleIcon } from '@/components/ui/icons';
import {
  buyerCountry,
  chargeFromOrder,
  chargeFromQuote,
  createCheckout,
  formatPrice,
  getQuote,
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
  useProducts,
  useRememberOrder,
} from '@/features/checkout';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';
import { getErrorCode } from '@/lib/api-client';

import { courseHref, unlockHref } from '../course-format';
import { courseProduct } from '../course-price';
import { useCourse } from '../hooks/useLearning';

const FIRST_PAYMENT = 1;
const NOT_FOUND = 'course_not_found';

/** "Your 2 preview lessons are already marked as watched." (L·A3) */
function previewNote(watched: number) {
  if (watched === 0) return undefined;
  return watched === 1
    ? 'Your preview lesson is already marked as watched.'
    : `Your ${watched} preview lessons are already marked as watched.`;
}

/**
 * L·A3 `/learn/:slug/unlock`: pay for a course, on the same payment card as everything else
 * (Stripe's form, or Paystack's page). `?order=&declined=1` comes back after a declined card.
 */
export function UnlockScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order') ?? undefined;
  const { openOrderId, order, isChecking } = useOpenOrder(orderId);
  const rememberOrder = useRememberOrder();
  const isDeclined = Boolean(openOrderId) && searchParams.get('declined') === '1';
  const account = useRequireAccount(unlockHref(slug));
  const course = useCourse(slug, Boolean(account.data));
  const products = useProducts();
  const viewerZone = useViewerTimeZone();
  const country = buyerCountry(account.data, viewerZone);
  const product = course.data ? courseProduct(products.data, course.data) : undefined;
  const quote = useQuery({
    queryKey: ['checkout-quote', product?.id, country],
    queryFn: () => getQuote({ productId: product?.id ?? '', country }),
    // Waits for the account, so the price never changes currency on screen.
    enabled: Boolean(product) && !account.isPending,
  });
  const hasIt = course.data?.access.hasAccess === true;

  // Nothing to pay for: it's theirs already (or free).
  useEffect(() => {
    if (hasIt && !openOrderId) router.replace(courseHref(slug));
  }, [hasIt, openOrderId, router, slug]);

  const payment = usePayment(async (idempotencyKey) => {
    if (openOrderId) return payInstallment(openOrderId, FIRST_PAYMENT, idempotencyKey);
    if (!product) throw new PaymentNotOpenableError();
    const result = await createCheckout(
      { country, items: [{ productId: product.id }] },
      idempotencyKey,
    );
    rememberOrder(result.order);
    return result.payment;
  });

  if (getErrorCode(course.error) === NOT_FOUND) {
    return (
      <PaymentFrame>
        <Alert tone="warning" title="We couldn't find this course">
          It may have been taken down.{' '}
          <Link href="/learn" className="font-bold underline">
            See every course
          </Link>
        </Alert>
      </PaymentFrame>
    );
  }
  if (course.isLoadingError) {
    return (
      <PaymentFrame>
        <PriceProblem reason="error" onRetry={() => void course.refetch()} />
      </PaymentFrame>
    );
  }
  if (!course.data || isChecking || (hasIt && !openOrderId)) {
    return (
      <PaymentFrame>
        <PaymentCardSkeleton />
      </PaymentFrame>
    );
  }

  const data = course.data;
  const charge = order ? chargeFromOrder(order) : quote.data && chargeFromQuote(quote.data);
  const price = charge ? formatPrice(charge.dueToday, charge.currency) : '';

  return (
    <PayCard
      title={isDeclined ? 'Payment declined' : 'Unlock your course'}
      subtitle={isDeclined ? "Let's try that again." : data.title}
      isDeclined={isDeclined}
      summary={
        charge ? (
          <OrderSummary
            title={`${data.title} · ${price}`}
            subtitle={`Lifetime access · ${data.lessons} lessons`}
            currency={charge.currency}
            tone={isDeclined ? 'grey' : 'peach'}
            icon={PlayCircleIcon}
            details={{ lines: charge.lines, credit: charge.credit, dueToday: charge.dueToday }}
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
      note={!isDeclined && previewNote(data.progress?.completedLessons ?? 0)}
      price={price}
      provider={charge?.provider ?? quote.data?.provider}
      payment={payment}
      canPay={Boolean(charge)}
      back={{ href: courseHref(slug) }}
    />
  );
}
