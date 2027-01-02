'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import {
  buyerCountry,
  cancelOrder,
  CardFormSkeleton,
  chargeFromOrder,
  chargeFromQuote,
  CHECKOUT_CURRENCY,
  createCheckout,
  DeclinedNotice,
  discountErrorMessage,
  getQuote,
  payInstallment,
  PaymentNotOpenableError,
  PayPage,
  PriceProblem,
  StripePanel,
  useDeclineCount,
  useOpenOrder,
  usePayment,
  useProducts,
  useRememberOrder,
} from '@/features/checkout';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';

import { courseHref, unlockedHref, unlockHref } from '../course-format';
import { coursePlans, PAY_IN_FULL, PLAN_PARAM } from '../course-plans';
import { courseProduct } from '../course-price';
import { useCourse } from '../hooks/useLearning';
import { CourseOrderSummary } from './unlock/CourseOrderSummary';
import { UnlockSkeleton } from './unlock/UnlockSkeleton';

const FIRST_PAYMENT = 1;
const NOT_FOUND = 'course_not_found';
const ORDER_PARAM = 'order';

/**
 * BC·05/06 `/learn/:slug/unlock`: pay for a course, Stripe's form beside the order summary.
 * `?plan=3` is the plan picked on the course page; `?order=&declined=1` comes back after a
 * declined card.
 */
export function UnlockScreen({ slug }: { slug: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const orderId = searchParams.get(ORDER_PARAM) ?? undefined;
  const { openOrderId, order, isChecking } = useOpenOrder(orderId);
  const rememberOrder = useRememberOrder();
  const isDeclined = Boolean(openOrderId) && searchParams.get('declined') === '1';
  const declines = useDeclineCount(openOrderId);
  // Visitors come here from the public course page: the plan they picked survives logging in.
  const plan = searchParams.get(PLAN_PARAM);
  const account = useRequireAccount(
    plan ? `${unlockHref(slug)}?${PLAN_PARAM}=${encodeURIComponent(plan)}` : unlockHref(slug),
  );
  const course = useCourse(slug, Boolean(account.data));
  const products = useProducts();
  const today = useNow();
  const country = buyerCountry(account.data);
  const product = course.data ? courseProduct(products.data, course.data) : undefined;
  const plans = coursePlans(product, CHECKOUT_CURRENCY);
  const asked = Number(plan);
  const installments =
    order?.installmentCount ?? (plans?.monthly?.installments === asked ? asked : PAY_IN_FULL);
  const [code, setCode] = useState<string>();
  const quoteKey = (discountCode: string | undefined) =>
    ['checkout-quote', product?.id, country, installments, discountCode ?? ''] as const;
  const quote = useQuery({
    queryKey: quoteKey(code),
    queryFn: () =>
      getQuote({
        productId: product?.id ?? '',
        country,
        installments: installments > PAY_IN_FULL ? installments : undefined,
        discountCode: code,
      }),
    // Waits for the account, so the country is known.
    enabled: Boolean(product) && !account.isPending,
  });
  const hasIt = course.data?.access.hasAccess === true;
  const paidOrderId = useRef<string | undefined>(undefined);

  // Nothing to pay for: it's theirs already (or free).
  useEffect(() => {
    if (hasIt && !openOrderId) router.replace(courseHref(slug));
  }, [hasIt, openOrderId, router, slug]);

  const payment = usePayment(async (idempotencyKey) => {
    if (openOrderId) {
      paidOrderId.current = openOrderId;
      return payInstallment(openOrderId, FIRST_PAYMENT, idempotencyKey);
    }
    if (!product) throw new PaymentNotOpenableError();
    const result = await createCheckout(
      {
        country,
        installments: installments > PAY_IN_FULL ? installments : undefined,
        discountCode: code,
        items: [{ productId: product.id }],
      },
      idempotencyKey,
    );
    rememberOrder(result.order);
    paidOrderId.current = result.order.id;
    return result.payment;
  });

  // A code took the whole price off: the order is paid already, with no card form.
  useEffect(() => {
    const id = paidOrderId.current;
    if (payment.isSettled && id) {
      router.replace(`${unlockedHref(slug)}?${ORDER_PARAM}=${encodeURIComponent(id)}`);
    }
  }, [payment.isSettled, router, slug]);

  // "Apply": checks the code with a quote. An order already open has the old price, so it's
  // given up and a new one made with the code.
  const apply = useMutation({
    mutationFn: async (discountCode: string) => {
      const checked = await getQuote({
        productId: product?.id ?? '',
        country,
        installments: installments > PAY_IN_FULL ? installments : undefined,
        discountCode,
      });
      if (openOrderId) {
        const cancelled = await cancelOrder(openOrderId);
        queryClient.setQueryData(['order', cancelled.id], cancelled);
      }
      return { discountCode, checked };
    },
    onSuccess: ({ discountCode, checked }) => {
      queryClient.setQueryData(quoteKey(discountCode), checked);
      setCode(discountCode);
      payment.restart();
    },
  });

  if (getErrorCode(course.error) === NOT_FOUND) {
    return (
      <div className="px-6 py-16 md:px-8 lg:px-page">
        <Alert tone="warning" title="We couldn't find this course" className="max-w-140">
          It may have been taken down.{' '}
          <Link href="/learn" className="font-bold underline">
            See every course
          </Link>
        </Alert>
      </div>
    );
  }
  if (course.isLoadingError) {
    return (
      <div className="px-6 py-16 md:px-8 lg:px-page">
        <div className="max-w-140">
          <PriceProblem reason="error" onRetry={() => void course.refetch()} />
        </div>
      </div>
    );
  }
  if (!course.data || isChecking || (hasIt && !openOrderId)) return <UnlockSkeleton />;

  const data = course.data;
  const charge = order ? chargeFromOrder(order) : quote.data && chargeFromQuote(quote.data);
  const problem = charge ? undefined : products.isError ? (
    <PriceProblem reason="error" onRetry={() => void products.refetch()} />
  ) : products.isSuccess && !product && !isDeclined ? (
    <PriceProblem reason="unavailable" />
  ) : quote.isError ? (
    <PriceProblem reason="error" onRetry={() => void quote.refetch()} />
  ) : undefined;

  return (
    <PayPage
      variant="course"
      back={{ href: courseHref(slug), label: 'Back to course' }}
      title="Unlock your course"
      notices={isDeclined && <DeclinedNotice declines={declines} />}
      pay={
        <StripePanel
          title="Payment method"
          payment={payment}
          canPay={Boolean(charge) && !apply.isPending}
          notReady={
            problem ? (
              <p className="text-body text-muted">The card form opens once the price is ready.</p>
            ) : (
              <CardFormSkeleton />
            )
          }
        />
      }
      summary={
        <CourseOrderSummary
          course={data}
          charge={charge}
          problem={problem}
          installments={installments}
          today={today}
          onApply={(value) => apply.mutate(value)}
          isApplying={apply.isPending}
          error={apply.isError ? discountErrorMessage(apply.error) : undefined}
        />
      }
    />
  );
}
