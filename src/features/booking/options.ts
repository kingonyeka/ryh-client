import { formatPrice, priceOf, type Product } from '@/features/checkout';
import type { Program } from '@/features/enrollment';

import type { ConsultationType } from './schemas';

// Choose (S1–S1d): the five ways to start. Names, lengths, prices, credits and cohort places
// come from the API; chips and the sidebar copy come from the frames.

export const OPTION_KEYS = ['fit', 'strategy', 'reset', 'course', 'masterclass'] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];
export const DEFAULT_OPTION: OptionKey = 'fit';

export type OptionGroup = 'consultations' | 'program' | 'courses';
export type OptionIcon = 'fit' | 'strategy' | 'program' | 'course' | 'masterclass';

export type OptionView = {
  key: OptionKey;
  group: OptionGroup;
  icon: OptionIcon;
  title: string;
  badge?: string;
  chips: string[];
  description: string;
  /** "Credited to the Reset if you enroll within 90 days", when the API says so. */
  creditLine?: string;
  /** The price on the card: "$149" with "One-time", or "$1,497" with "or 3 × $549". */
  price?: { amount: string; note: string };
  selection: {
    summary: string;
    lines: { label: string; value: string }[];
    nextSteps: string[];
    footnote?: string;
  };
};

export const RESET_SLUG = '12-week-reset';
const COURSE_SLUG = 'complete-course';
const MASTERCLASS_SLUG = 'metabolism-masterclass';
const ONE_TIME = 'One-time';
const SPLIT_PAYMENTS = 3;
// The API keeps a Fit Consultation credit for 90 days (references/api-reference.md → credits).
export const CREDIT_DAYS = 90;

export const BOOK_TIME_HREF = '/book/time';
export const ENROLL_HREF = '/enroll/cohort';
/** Guests answer the safety check before they sign up (user, 2026-12-17). */
export const SAFETY_CHECK_HREF = '/enroll/check';
export const COURSES_HREF = '/courses';

export function isOptionKey(value: string | null): value is OptionKey {
  return (OPTION_KEYS as readonly (string | null)[]).includes(value);
}

/** "Mon, Jan 11" for a YYYY-MM-DD date. */
export function formatCohortDate(isoDate: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

function creditsTheReset(products: readonly Product[] | undefined, slug: string) {
  return products?.find((p) => p.slug === slug)?.creditFor?.includes(RESET_SLUG) ?? false;
}

function oneTimePrice({ products, currency }: OptionData, slug: string) {
  const price = priceOf(products, slug, currency);
  return price
    ? { amount: formatPrice(price.unitAmount, price.currency), note: ONE_TIME }
    : undefined;
}

type OptionData = {
  types?: readonly ConsultationType[];
  products?: readonly Product[];
  program?: Program;
  /** What to show prices in (useDisplayCurrency). */
  currency: string;
};

function consultation(key: 'fit' | 'strategy', data: OptionData): OptionView | undefined {
  const type = data.types?.find((t) => t.key === key);
  if (!type) return undefined;
  const price = oneTimePrice(data, type.productSlug);
  const hasCredit = creditsTheReset(data.products, type.productSlug);
  const isFit = key === 'fit';
  return {
    key,
    group: 'consultations',
    icon: key,
    title: type.name,
    badge: isFit ? 'Most booked' : undefined,
    chips: isFit
      ? [`${type.minutes} min`, 'Video call']
      : [`${type.minutes} min`, 'Video call', 'Written plan'],
    description: type.description ?? '',
    creditLine: hasCredit
      ? `Credited to the Reset if you enroll within ${CREDIT_DAYS} days`
      : undefined,
    price,
    selection: {
      summary: isFit
        ? `${type.minutes}-min video call with Dr. Dieter to check the 12-week program is right for you.`
        : `${type.minutes}-min video call with Dr. Dieter, plus a written personal plan`,
      lines: [
        ...(price ? [{ label: 'Price', value: price.amount }] : []),
        ...(price && hasCredit
          ? [{ label: 'If you join the program', value: `${price.amount} off` }]
          : []),
        ...(isFit ? [] : [{ label: 'Written plan', value: 'Included' }]),
      ],
      nextSteps: ['Pick a time', 'Add your details', 'Pay securely'],
      footnote: 'Free reschedule up to 24h before',
    },
  };
}

function reset(data: OptionData): OptionView | undefined {
  const product = data.products?.find((p) => p.slug === RESET_SLUG);
  if (!product) return undefined;
  const price = priceOf(data.products, RESET_SLUG, data.currency);
  const plans = price?.plans ?? [];
  const money = (amount: number) => formatPrice(amount, price?.currency ?? data.currency);
  const full = plans.find((plan) => plan.installments === 1);
  const split = plans.find((plan) => plan.installments === SPLIT_PAYMENTS);
  const cohort = data.program?.nextCohort;
  const starts = cohort ? `Next cohort starts ${formatCohortDate(cohort.startsOn)}.` : '';
  return {
    key: 'reset',
    group: 'program',
    icon: 'program',
    title: product.name,
    badge: cohort ? `${cohort.placesLeft} places left` : undefined,
    chips: ['12 weeks', 'Live group coaching', 'Course included'],
    description:
      `Weekly live sessions with Dr. Dieter and a small group, plus the Complete Course. ${starts}`.trim(),
    price: full
      ? {
          amount: money(full.amount),
          note: split ? `or ${SPLIT_PAYMENTS} × ${money(split.amount)}` : ONE_TIME,
        }
      : undefined,
    selection: {
      summary: `Live group coaching with Dr. Dieter. ${starts}`.trim(),
      lines: [
        ...(full ? [{ label: 'Pay in full', value: money(full.amount) }] : []),
        ...(split
          ? [{ label: `Or ${SPLIT_PAYMENTS} monthly payments`, value: money(split.amount) }]
          : []),
      ],
      nextSteps: ['Choose your cohort', 'Add your details', 'Pay securely'],
      footnote: 'Full refund up to 7 days before you start',
    },
  };
}

function course(key: 'course' | 'masterclass', data: OptionData): OptionView | undefined {
  const slug = key === 'course' ? COURSE_SLUG : MASTERCLASS_SLUG;
  const product = data.products?.find((p) => p.slug === slug);
  if (!product) return undefined;
  const price = oneTimePrice(data, slug);
  const hasCredit = creditsTheReset(data.products, slug);
  const isCourse = key === 'course';
  const credit = hasCredit ? ' Free if you later join the Reset.' : '';
  return {
    key,
    group: 'courses',
    icon: key,
    title: product.name,
    chips: isCourse
      ? ['Self-paced', '13 modules', 'Lifetime access']
      : ['Self-paced', '90-min class'],
    description: isCourse
      ? `Every module on video and reading, on your schedule.${credit}`
      : `One class on why weight settles around the middle, and the first three changes to make.${credit}`,
    price,
    selection: {
      summary: isCourse
        ? '13 modules on video and reading. Self-paced, lifetime access.'
        : 'One recorded 90-minute class, on your schedule.',
      lines: [
        ...(price ? [{ label: 'Price', value: price.amount }] : []),
        { label: 'Access', value: 'Instant' },
      ],
      nextSteps: [
        'Add your details',
        'Pay securely',
        isCourse ? 'Start Module 1' : 'Watch the class',
      ],
      footnote: hasCredit ? 'Credited in full if you join the Reset later' : undefined,
    },
  };
}

/** The options to show, in order; ones whose data hasn't loaded are left out. */
export function buildOptions(data: OptionData): OptionView[] {
  return [
    consultation('fit', data),
    consultation('strategy', data),
    reset(data),
    course('course', data),
    course('masterclass', data),
  ].filter((option): option is OptionView => option !== undefined);
}

/** Where Continue goes for each option. Guests start the program with its safety check. */
export function continueHref(key: OptionKey, isSignedIn: boolean) {
  if (key === 'fit' || key === 'strategy') return `${BOOK_TIME_HREF}?type=${key}`;
  if (key === 'reset') return isSignedIn ? ENROLL_HREF : SAFETY_CHECK_HREF;
  return COURSES_HREF;
}
