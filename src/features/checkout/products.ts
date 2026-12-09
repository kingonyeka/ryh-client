import { formatMoney } from '@/lib/format-money';

import type { Product, ProductPrice } from './schemas';

/** The profile shows USD prices (user); the checkout quote picks the buyer's currency. */
export const DISPLAY_CURRENCY = 'USD';

/** A product's price in `currency`, if it has one. */
export function priceOf(
  products: readonly Product[] | undefined,
  slug: string,
  currency = DISPLAY_CURRENCY,
): ProductPrice | undefined {
  return products
    ?.find((product) => product.slug === slug)
    ?.prices.find((price) => price.currency === currency);
}

/** "$149" */
export function formatPrice(cents: number, currency = DISPLAY_CURRENCY) {
  return formatMoney(cents, currency, { isTrimmingWholeAmounts: true });
}
