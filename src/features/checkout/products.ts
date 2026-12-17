import { formatMoney } from '@/lib/format-money';

import { DEFAULT_CURRENCY } from './country';
import type { Product, ProductPrice } from './schemas';

/**
 * A product's price in `currency`, or in dollars when it has none in that currency, which is also
 * what checkout charges then. Always show it with its own `currency`.
 */
export function priceOf(
  products: readonly Product[] | undefined,
  slug: string,
  currency: string,
): ProductPrice | undefined {
  const prices = products?.find((product) => product.slug === slug)?.prices;
  return (
    prices?.find((price) => price.currency === currency) ??
    prices?.find((price) => price.currency === DEFAULT_CURRENCY)
  );
}

/** "$149" or "₦75,000" */
export function formatPrice(cents: number, currency: string) {
  return formatMoney(cents, currency, { isTrimmingWholeAmounts: true });
}
