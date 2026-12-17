import type { StaticImageData } from 'next/image';

import completeCoursePhoto from '@/assets/portal/complete-course.jpg';
import masterclassPhoto from '@/assets/portal/masterclass.jpg';
import resetPhoto from '@/assets/portal/metabolic-reset.jpg';
import type { Profile } from '@/features/assessment';
import {
  creditFor,
  formatPrice,
  priceCurrency,
  priceOf,
  type Credit,
  type Product,
} from '@/features/checkout';
import { PROGRAM_SLUG } from '@/features/enrollment';
import { formatDayAndMonth } from '@/lib/dates';

import { PORTAL_ACTIONS } from './constants';

// D·03 "Courses that match your profile". Names, prices and credits come from the API; the rest
// of each card is the frame's.

const SPLIT_PAYMENTS = 3;

const CARDS = [
  {
    slug: PROGRAM_SLUG,
    badge: 'Live coaching',
    photo: resetPhoto,
    photoAlt: 'Two women laughing together in a park at sunset',
    action: 'See the program',
    href: PORTAL_ACTIONS.program,
  },
  {
    slug: 'complete-course',
    badge: 'Self-paced',
    photo: completeCoursePhoto,
    photoAlt: 'A woman in workout clothes laughing by a window at sunset',
    action: 'View course',
    href: PORTAL_ACTIONS.courses,
  },
  {
    slug: 'metabolism-masterclass',
    badge: 'Start small',
    photo: masterclassPhoto,
    photoAlt: 'A smiling woman in workout clothes holding a water bottle',
    action: 'Watch the preview',
    href: PORTAL_ACTIONS.courses,
  },
] as const;

const META: Record<string, (maxPeople?: number) => string> = {
  [PROGRAM_SLUG]: (maxPeople) =>
    `12 weeks · Live coaching${maxPeople ? ` · Cohort of ${maxPeople}` : ''}`,
  'complete-course': () => '13 modules · Video and reading',
  'metabolism-masterclass': () => 'One 90-minute class · Video',
};

export type RecommendedCard = {
  slug: string;
  title: string;
  badge: string;
  /** The profile's own pick. */
  isMatch: boolean;
  photo: StaticImageData;
  photoAlt: string;
  meta: string;
  price?: { amount: string; note: string };
  /** A credit they have, or one this purchase would give. */
  credit?: { text: string; isTheirs: boolean };
  action: string;
  href: string;
};

type RecommendedData = {
  products: readonly Product[];
  credits?: readonly Credit[];
  profile?: Profile;
  maxPeople?: number;
  /** What to show prices in (useDisplayCurrency). */
  currency: string;
};

/** The first of the three the profile recommends, its main pick before the alternatives. */
function matchedSlug(profile: Profile | undefined) {
  if (!profile) return undefined;
  const { primary, alternatives } = profile.recommendation;
  return [primary, ...alternatives]
    .map((offer) => offer.slug)
    .find((slug) => CARDS.some((card) => card.slug === slug));
}

function cardPrice(products: readonly Product[], slug: string, currency: string) {
  const price = priceOf(products, slug, currency);
  if (!price) return undefined;
  const split = price.plans?.find((plan) => plan.installments === SPLIT_PAYMENTS);
  return {
    amount: formatPrice(price.unitAmount, price.currency),
    note: split
      ? `or ${SPLIT_PAYMENTS} × ${formatPrice(split.amount, price.currency)}`
      : 'one-time',
  };
}

function cardCredit(
  product: Product,
  credits: readonly Credit[] | undefined,
  currency: string,
): RecommendedCard['credit'] {
  const credit = creditFor(credits, product.slug, priceCurrency(product, currency));
  if (credit) {
    const until = credit.expiresAt
      ? ` if you enroll by ${formatDayAndMonth(credit.expiresAt)}`
      : '';
    const amount = formatPrice(credit.remaining, credit.currency);
    return { text: `Your ${amount} credit comes off the price${until}`, isTheirs: true };
  }
  if (product.creditFor?.includes(PROGRAM_SLUG)) {
    return { text: 'Credited if you later join the 12-Week Reset', isTheirs: false };
  }
  return undefined;
}

/** The cards to show; products the API doesn't sell are left out. */
export function recommendedCards({
  products,
  credits,
  profile,
  maxPeople,
  currency,
}: RecommendedData): RecommendedCard[] {
  const match = matchedSlug(profile);
  return CARDS.flatMap((card) => {
    const product = products.find((item) => item.slug === card.slug);
    if (!product) return [];
    return [
      {
        ...card,
        title: product.name,
        isMatch: card.slug === match,
        meta: META[card.slug]?.(maxPeople) ?? '',
        price: cardPrice(products, card.slug, currency),
        credit: cardCredit(product, credits, currency),
      },
    ];
  });
}
