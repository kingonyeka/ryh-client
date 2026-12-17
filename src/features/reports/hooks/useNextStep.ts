'use client';

import { useCredits } from '@/features/checkout';
import { useCoachingMe } from '@/features/enrollment';

import { nextStepOf } from '../next-step';
import type { Report } from '../schemas';

const FINISHED = 'finished';

/** What Dr. Dieter recommended in a report, once it's known whether they already have it. */
export function useNextStep(report: Report) {
  const credits = useCredits();
  const coaching = useCoachingMe();
  if (credits.isLoading || coaching.isLoading) return undefined;
  return nextStepOf({
    recommendation: report.content.recommendation,
    credits: credits.data,
    isInProgram: coaching.data?.enrolments.some(({ state }) => state !== FINISHED) ?? false,
  });
}
