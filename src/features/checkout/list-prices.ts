import { DEFAULT_CURRENCY } from './country';
import { formatPrice } from './products';

// TODO(catalogue): the public pages are built ahead of time, so they can't wait for the API.
// Copied from the live GET /products on 2026-12-17, in cents and kobo: change both together.
const LIST_PRICES = {
  fit: { USD: 14_900, NGN: 7_500_000 },
  strategy: { USD: 39_700, NGN: 20_000_000 },
  program: { USD: 149_700, NGN: 75_000_000 },
  programInstalment: { USD: 54_900, NGN: 27_500_000 },
  course: { USD: 29_700, NGN: 15_000_000 },
  masterclass: { USD: 9_700, NGN: 5_000_000 },
} as const;

export type ListPrice = keyof typeof LIST_PRICES;

/** "₦75,000" for NGN, "$149" for dollars and for currencies we have no price in. */
export function listPrice(key: ListPrice, currency: string) {
  const prices: Record<string, number | undefined> = LIST_PRICES[key];
  const local = prices[currency];
  return local === undefined
    ? formatPrice(LIST_PRICES[key][DEFAULT_CURRENCY], DEFAULT_CURRENCY)
    : formatPrice(local, currency);
}

const PRICE_PATTERN = /\{(\w+)\}/g;
const isListPrice = (key: string): key is ListPrice => key in LIST_PRICES;

/** Fills in copy like "{program} or 3 × {programInstalment}". */
export function fillPrices(text: string, currency: string) {
  return text.replace(PRICE_PATTERN, (match, key: string) =>
    isListPrice(key) ? listPrice(key, currency) : match,
  );
}
