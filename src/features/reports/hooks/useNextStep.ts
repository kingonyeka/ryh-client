'use client';

import { priceCurrency, useCredits, useDisplayCurrency, useProducts } from '@/features/checkout';
import { useCoachingMe } from '@/features/enrollment';

import { nextStepOf } from '../next-step';
import type { Report } from '../schemas';

const FINISHED = 'finished';

/** What Dr. Dieter recommended in a report, once it's known whether they already have it. */
export function useNextStep(report: Report) {
  const credits = useCredits();
  const coaching = useCoachingMe();
  const products = useProducts();
  const displayCurrency = useDisplayCurrency();
  if (credits.isLoading || coaching.isLoading || products.isLoading) return undefined;

  const { recommendation } = report.content;
  const product = products.data?.find(({ slug }) => slug === recommendation?.offerSlug);
  return nextStepOf({
    recommendation,
    currency: product ? priceCurrency(product, displayCurrency) : displayCurrency,
    credits: credits.data,
    isInProgram: coaching.data?.enrolments.some(({ state }) => state !== FINISHED) ?? false,
  });
}
