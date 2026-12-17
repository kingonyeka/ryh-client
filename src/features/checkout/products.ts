import { formatMoney } from '@/lib/format-money';

import { DEFAULT_CURRENCY } from './country';
import type { Credit, Product, ProductPrice } from './schemas';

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

/** The currency `priceOf` shows a product in. */
export function priceCurrency(product: Product, currency: string) {
  return priceOf([product], product.slug, currency)?.currency ?? currency;
}

/**
 * A credit that comes off this product. Only one in the currency it's sold in: checkout never takes
 * a naira credit off a dollar price, so the two aren't shown together (user, 2026-12-17).
 */
export function creditFor(
  credits: readonly Credit[] | undefined,
  slug: string,
  currency: string,
): Credit | undefined {
  return credits?.find(
    (credit) =>
      credit.currency === currency && credit.appliesTo.some((target) => target.slug === slug),
  );
}

/** "$149" or "₦75,000" */
export function formatPrice(cents: number, currency: string) {
  return formatMoney(cents, currency, { isTrimmingWholeAmounts: true });
}
