'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import {
  countDecline,
  currentAmount,
  formatExactPrice,
  orderOutcome,
  PaymentResultCard,
  useOrderProgress,
  type Order,
  type ResultRow,
} from '@/features/checkout';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { maskEmail } from '@/lib/mask-email';

import { getCourse } from '../api';
import { courseHref, lessonHref, unlockedHref, unlockHref } from '../course-format';
import { PAY_IN_FULL, PLAN_PARAM, planLabel } from '../course-plans';
import type { CourseDetail } from '../schemas';

// Access arrives by event a second or two after the payment (references/api-reference.md).
const POLL_MS = 2000;
/** Past this, say it's taking longer (still checking). */
export const SLOW_AFTER_MS = 60_000;
const CONTACT_HREF = '/contact';

function nextLesson(course: CourseDetail) {
  const lessons = course.modules.flatMap((module) => module.lessons);
  return lessons.find((lesson) => lesson.id === course.progress?.nextLessonId) ?? lessons[0];
}

/** Course, Plan and Amount (BC·07–09); the amount marked "not charged" when it didn't go through. */
function rowsOf(order: Order | undefined, course: CourseDetail | undefined, isCharged = true) {
  const name = order?.lines.find((line) => line.kind === 'course')?.name ?? course?.title;
  const rows: ResultRow[] = name ? [{ label: 'Course', value: name }] : [];
  if (!order) return rows;
  const amount = `${formatExactPrice(currentAmount(order), order.currency)} ${order.currency}`;
  rows.push(
    { label: 'Plan', value: planLabel(order.installmentCount ?? PAY_IN_FULL) },
    isCharged
      ? { label: 'Amount', value: amount }
      : { label: 'Amount', value: `${amount} · not charged`, isError: true },
  );
  return rows;
}

/**
 * BC·07–09 `/learn/:slug/unlocked?order=`: back from Stripe. Confirms the payment, then waits for
 * the course to open; or says it didn't go through.
 */
export function UnlockedScreen({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const orderId = useSearchParams().get('order') ?? undefined;
  const account = useRequireAccount(unlockedHref(slug));
  const order = useOrderProgress(orderId);
  const outcome = order.data ? orderOutcome(order.data) : undefined;
  const isPaid = !orderId || outcome === 'paid';
  const course = useQuery({
    queryKey: ['courses', 'detail', slug],
    queryFn: () => getCourse(slug),
    enabled: Boolean(account.data),
    refetchInterval: (query) => (isPaid && !query.state.data?.access.hasAccess ? POLL_MS : false),
  });
  const [isSlow, setIsSlow] = useState(false);
  const isOpen = isPaid && course.data?.access.hasAccess === true;
  const counted = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  // Learn, Home and the course page then show it as theirs.
  useEffect(() => {
    if (isOpen) void queryClient.invalidateQueries({ queryKey: ['courses'], refetchType: 'none' });
  }, [isOpen, queryClient]);

  // From a few declines on, the unlock page suggests the bank or the care team.
  useEffect(() => {
    if (outcome !== 'declined' || !order.data || counted.current) return;
    counted.current = true;
    countDecline(order.data.id);
  }, [outcome, order.data]);

  if (order.isError) {
    return (
      <PaymentResultCard
        tone="error"
        title="We couldn't find your payment"
        text="If you paid, we'll email your confirmation. Contact us if it doesn't arrive."
      >
        <Button
          isFullWidth
          isLoading={order.isFetching}
          loadingLabel="Checking again…"
          onClick={() => void order.refetch()}
        >
          Check again
        </Button>
        <ButtonLink href={CONTACT_HREF} variant="tertiary" isFullWidth>
          Contact us
        </ButtonLink>
      </PaymentResultCard>
    );
  }

  if (order.data && (outcome === 'declined' || outcome === 'expired')) {
    const isDeclined = outcome === 'declined';
    const retry = new URLSearchParams(
      isDeclined
        ? { order: order.data.id, declined: '1' }
        : { [PLAN_PARAM]: String(order.data.installmentCount ?? PAY_IN_FULL) },
    );
    return (
      <PaymentResultCard
        tone="error"
        title={isDeclined ? "Your payment didn't go through" : "Your payment wasn't finished"}
        text={
          isDeclined
            ? "Your bank didn't approve the payment, so you haven't been charged. Check your card details or try another card."
            : "The payment page closed before it went through, so you haven't been charged."
        }
        rows={rowsOf(order.data, course.data, false)}
      >
        <ButtonLink href={`${unlockHref(slug)}?${retry.toString()}`} isFullWidth>
          Try again
        </ButtonLink>
        <ButtonLink href={courseHref(slug)} variant="tertiary" isFullWidth>
          Back to course
        </ButtonLink>
      </PaymentResultCard>
    );
  }

  if (isOpen && course.data && account.data) {
    const data = course.data;
    const next = nextLesson(data);
    return (
      <PaymentResultCard
        tone="success"
        title="Your course is unlocked"
        text={`${data.title} is now in Learn, ready when you are. All ${data.lessons} lessons are open.`}
        rows={rowsOf(order.data, data)}
        footnote={order.data && `Receipt sent to ${maskEmail(account.data.email)}`}
      >
        <ButtonLink href={next ? lessonHref(slug, next.id) : courseHref(slug)} isFullWidth>
          Start learning
        </ButtonLink>
        <ButtonLink href="/learn" variant="tertiary" isFullWidth>
          Back to Learn
        </ButtonLink>
      </PaymentResultCard>
    );
  }

  return (
    <PaymentResultCard
      tone="pending"
      title="Confirming your payment…"
      text="This takes a few seconds. Please keep this page open."
      rows={rowsOf(order.data, course.data)}
      footnote="Don't refresh or go back. We'll take you to your course as soon as it's confirmed."
    >
      {isSlow && (
        <Alert tone="info" title="This is taking longer than usual" className="text-left">
          {isPaid
            ? "Your payment went through. We'll email you as soon as your course is open, or come back to it from Learn."
            : "You can close this page: we'll email you as soon as your course is unlocked."}
        </Alert>
      )}
    </PaymentResultCard>
  );
}
