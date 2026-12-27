import { formatPrice, priceOf, type Product } from '@/features/checkout';

import type { CourseDetail } from './schemas';

// BC·01–03: how a course can be paid for. The plans come from the product's price (`plans`).

/** BC·03: "Monthly payments are offered on courses of $400 and up" (backend question 3). */
export const MONTHLY_FROM_CENTS = 40_000;
export const PAY_IN_FULL = 1;
/** `?plan=3` on the unlock page: the plan picked on the course page. */
export const PLAN_PARAM = 'plan';

export type CoursePlan = {
  installments: number;
  /** Today's payment. */
  amount: number;
  total: number;
  /** Each payment after today's. */
  later: number[];
};

export type CoursePlans = {
  currency: string;
  full: CoursePlan;
  /** Three monthly payments, when the product offers them. */
  monthly?: CoursePlan;
  /** BC·03: no monthly plan because the course costs under $400. */
  isMonthlyTooLow: boolean;
};

/** The payments after the first: the same amount, the last one taking what's left. */
export function laterPayments({ installments, amount, total }: Omit<CoursePlan, 'later'>) {
  return Array.from({ length: Math.max(0, installments - 1) }, (_, index) =>
    index === installments - 2 ? total - amount * (installments - 1) : amount,
  );
}

/** How a course's product can be paid for, in `currency` when it's sold in it. */
export function coursePlans(product: Product | undefined, currency: string) {
  const price = product && priceOf([product], product.slug, currency);
  if (!price) return undefined;
  const plans = price.plans ?? [];
  const full = plans.find((plan) => plan.installments === PAY_IN_FULL) ?? {
    installments: PAY_IN_FULL,
    amount: price.unitAmount,
    total: price.unitAmount,
  };
  const monthly = plans.find((plan) => plan.installments > PAY_IN_FULL);
  return {
    currency: price.currency,
    full: { ...full, later: [] },
    monthly: monthly && { ...monthly, later: laterPayments(monthly) },
    isMonthlyTooLow: !monthly && full.total < MONTHLY_FROM_CENTS,
  } satisfies CoursePlans;
}

/** "Pay in full", "3 monthly payments" */
export const planLabel = (installments: number) =>
  installments > PAY_IN_FULL ? `${installments} monthly payments` : 'Pay in full';

/** `count` dates a month apart after `from` (the 31st falls back to the month's last day). */
export function monthlyDates(from: Date, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const month = from.getMonth() + index + 1;
    const lastDay = new Date(from.getFullYear(), month + 1, 0).getDate();
    return new Date(from.getFullYear(), month, Math.min(from.getDate(), lastDay));
  });
}

const DAY_MONTH = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const DAY_MONTH_YEAR = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "21 Jan and 21 Feb", or "…21 Feb 2027" with the year on the last one. */
export function listDates(dates: readonly Date[], hasYear = false) {
  const labels = dates.map((date, index) =>
    (hasYear && index === dates.length - 1 ? DAY_MONTH_YEAR : DAY_MONTH).format(date),
  );
  return joinAnd(labels);
}

function joinAnd(items: readonly string[]) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/**
 * BC·02: "Then $149.67 on 21 Jan and $149.66 on 21 Feb 2027. Total $449." The quote has no due
 * dates yet (backend question 2), so they're a month apart from today.
 */
export function thenLine(plan: CoursePlan, currency: string, today: Date) {
  const dates = monthlyDates(today, plan.later.length);
  const parts = plan.later.map((amount, index) => {
    const date = dates[index];
    // istanbul ignore next -- one date per later payment.
    if (!date) return formatPrice(amount, currency);
    const label = (index === plan.later.length - 1 ? DAY_MONTH_YEAR : DAY_MONTH).format(date);
    return `${formatPrice(amount, currency)} on ${label}`;
  });
  return `Then ${joinAnd(parts)}. Total ${formatPrice(plan.total, currency)}.`;
}

/** BC·01 "What you get", from what the course has. */
export function whatYouGet({ includes, tier }: Pick<CourseDetail, 'includes' | 'tier'>) {
  const { lessons, videoLessons, readingLessons, hasTranscripts, workbook, certificate } = includes;
  const kind =
    readingLessons === 0 ? 'video lessons' : videoLessons === 0 ? 'reading lessons' : 'lessons';
  return [
    `${lessons} ${kind}${hasTranscripts && videoLessons > 0 ? ' with transcripts' : ''}`,
    workbook && 'Workbook (PDF)',
    tier === 'free' ? 'Access on phone and computer' : 'Lifetime access, on phone and computer',
    certificate && 'Certificate signed by Dr. Dieter',
  ].filter((item): item is string => Boolean(item));
}
