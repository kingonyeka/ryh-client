import { formatMoney } from '@/lib/format-money';

import { CHECKOUT_CURRENCY } from './country';
import type { Credit, Product, ProductPrice } from './schemas';

/**
 * A product's price in `currency` (always US dollars now), or in dollars when it has none in it.
 * Always show it with its own `currency`.
 */
export function priceOf(
  products: readonly Product[] | undefined,
  slug: string,
  currency: string,
): ProductPrice | undefined {
  const prices = products?.find((product) => product.slug === slug)?.prices;
  return (
    prices?.find((price) => price.currency === currency) ??
    prices?.find((price) => price.currency === CHECKOUT_CURRENCY)
  );
}

/** The currency `priceOf` shows a product in. */
export function priceCurrency(product: Product, currency: string) {
  return priceOf([product], product.slug, currency)?.currency ?? currency;
}

/**
 * A credit that comes off this product. Only one in the currency it's sold in: a credit left from
 * an older payment in another currency never comes off a dollar price.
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

/** "$149" */
export function formatPrice(cents: number, currency: string) {
  return formatMoney(cents, currency, { isTrimmingWholeAmounts: true });
}

/** "$149.00": order summaries and receipts always show the cents. */
export function formatExactPrice(cents: number, currency: string) {
  return formatMoney(cents, currency);
}
