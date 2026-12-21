import {
  BOOK_CONSULTATION_HREF,
  creditFor,
  formatPrice,
  OPTION_PARAM,
  type Credit,
} from '@/features/checkout';
import { PROGRAM_SLUG } from '@/features/enrollment';
import { formatDay } from '@/lib/dates';

type NextStepCopy = { offer: string; title: string; text: string; href: string; action: string };

/** RP·05 "Next step", for each product Dr. Dieter can recommend (the API's `offerSlug`). */
const NEXT_STEPS: Record<string, NextStepCopy> = {
  [PROGRAM_SLUG]: {
    offer: '12-Week Metabolic Reset',
    title: 'Join the program',
    text: 'Dr. Dieter thinks the 12-week program fits your goals.',
    href: '/coaching',
    action: 'See the program',
  },
  'complete-course': {
    offer: 'Complete Course',
    title: 'Take the course',
    text: 'Dr. Dieter thinks the Complete Course fits your goals.',
    href: '/courses',
    action: 'See the courses',
  },
  'metabolism-masterclass': {
    offer: 'Metabolism Masterclass',
    title: 'Watch the class',
    text: 'Dr. Dieter thinks the Metabolism Masterclass is a good place to start.',
    href: '/courses',
    action: 'See the courses',
  },
  'fit-consultation': {
    offer: 'Fit Consultation',
    title: 'Book your next call',
    text: 'Dr. Dieter suggests a 30-minute Fit Consultation.',
    href: `${BOOK_CONSULTATION_HREF}&${OPTION_PARAM}=fit`,
    action: 'Book a consultation',
  },
  'strategy-consultation': {
    offer: 'Strategy Consultation',
    title: 'Book your next call',
    text: 'Dr. Dieter suggests a 75-minute Strategy Consultation.',
    href: `${BOOK_CONSULTATION_HREF}&${OPTION_PARAM}=strategy`,
    action: 'Book a consultation',
  },
};

export type NextStep = NextStepCopy & {
  /** Why, in Dr. Dieter's words. */
  reason: string;
  /** Money they already have toward it. */
  credit?: Credit;
};

type NextStepInput = {
  recommendation: { offerSlug: string; reason: string } | null | undefined;
  credits: readonly Credit[] | undefined;
  isInProgram: boolean;
  /** What the recommended product is sold in. */
  currency: string;
};

/** What Dr. Dieter recommends next; nothing if they're already in the program. */
export function nextStepOf({
  recommendation,
  credits,
  isInProgram,
  currency,
}: NextStepInput): NextStep | undefined {
  const copy = recommendation && NEXT_STEPS[recommendation.offerSlug];
  if (!copy || (recommendation.offerSlug === PROGRAM_SLUG && isInProgram)) return undefined;
  return {
    ...copy,
    reason: recommendation.reason,
    credit: creditFor(credits, recommendation.offerSlug, currency),
  };
}

/** Dr. Dieter's reason, and "Your $149 credit comes off the price until Tue 1 Dec." */
export function nextStepText({ reason, credit }: NextStep) {
  if (!credit) return reason;
  const amount = formatPrice(credit.remaining, credit.currency);
  const until = credit.expiresAt ? ` until ${formatDay(credit.expiresAt)}` : '';
  return `${reason} Your ${amount} credit comes off the price${until}.`.trim();
}
