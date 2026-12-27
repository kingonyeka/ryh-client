import { formatExactPrice, formatPrice, priceOf, type Product } from '@/features/checkout';

import type { ConsultationType } from './schemas';

// Choose a consultation (BK·01–03): Fit and Strategy. /book shows the consultations only
// (decision 4, 2026-12-26). Names, lengths, prices and credits come from the API; chips and the
// side card's copy come from the frames.

export const OPTION_KEYS = ['fit', 'strategy'] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];
export const DEFAULT_OPTION: OptionKey = 'fit';

export type OptionView = {
  key: OptionKey;
  title: string;
  minutes: number;
  /** BK·01 "Recommended for you": what their assessment points to. */
  isRecommended: boolean;
  chips: string[];
  description: string;
  /** "Your $149 counts toward the 12-week Reset if you join within 90 days.", when the API says so. */
  creditLine?: string;
  /** "Based on your assessment: …", on the recommended card. */
  reason?: string;
  /** "$149" and the side card's "$149.00 USD". */
  price?: { amount: string; exact: string; currency: string };
  /** BK·01 "If you join the Reset in 90 days · $149 off". */
  hasCredit: boolean;
};

export const RESET_SLUG = '12-week-reset';
// The API keeps a Fit Consultation credit for 90 days (references/api-reference.md → credits).
export const CREDIT_DAYS = 90;
export const BOOK_TIME_HREF = '/book/time';

export function isOptionKey(value: string | null): value is OptionKey {
  return (OPTION_KEYS as readonly (string | null)[]).includes(value);
}

/** "your answers point to…": the reason reads on after "Based on your assessment:". */
function lowerFirst(text: string) {
  const [first = '', second = ''] = text;
  return second === second.toUpperCase() ? text : `${first.toLowerCase()}${text.slice(1)}`;
}

type OptionData = {
  types?: readonly ConsultationType[];
  products?: readonly Product[];
  /** What to show prices in (CHECKOUT_CURRENCY). */
  currency: string;
  /** The assessment's recommendation: its product slug and first reason. */
  recommended?: { slug: string; reason?: string };
};

function consultation(key: OptionKey, data: OptionData): OptionView | undefined {
  const type = data.types?.find((t) => t.key === key);
  if (!type) return undefined;
  const price = priceOf(data.products, type.productSlug, data.currency);
  const hasCredit =
    data.products?.find((p) => p.slug === type.productSlug)?.creditFor?.includes(RESET_SLUG) ??
    false;
  const amount = price && formatPrice(price.unitAmount, price.currency);
  const isRecommended = data.recommended?.slug === type.productSlug;
  const reason = data.recommended?.reason;
  return {
    key,
    title: type.shortName,
    minutes: type.minutes,
    isRecommended,
    chips: [
      `${type.minutes} min`,
      'Video call',
      'With Dr. Dieter',
      ...(key === 'strategy' ? ['Written plan'] : []),
    ],
    description: type.description ?? '',
    creditLine:
      hasCredit && amount
        ? `Your ${amount} counts toward the 12-week Reset if you join within ${CREDIT_DAYS} days.`
        : undefined,
    reason: isRecommended && reason ? `Based on your assessment: ${lowerFirst(reason)}` : undefined,
    price:
      price && amount
        ? {
            amount,
            exact: `${formatExactPrice(price.unitAmount, price.currency)} ${price.currency}`,
            currency: price.currency,
          }
        : undefined,
    hasCredit,
  };
}

/** Fit, then Strategy; one whose data hasn't loaded is left out. */
export function buildOptions(data: OptionData): OptionView[] {
  return OPTION_KEYS.map((key) => consultation(key, data)).filter(
    (option): option is OptionView => option !== undefined,
  );
}

/** Continue: pick a time for that consultation. */
export const continueHref = (key: OptionKey) => `${BOOK_TIME_HREF}?type=${key}`;
