import { CHECKOUT_CURRENCY } from './country';
import { formatPrice } from './products';

// TODO(catalogue): the public pages are built ahead of time, so they can't wait for the API.
// Copied from the live GET /products on 2026-12-17, in cents.
const LIST_PRICES = {
  fit: 14_900,
  strategy: 39_700,
  program: 149_700,
  programInstalment: 54_900,
  course: 29_700,
  masterclass: 9_700,
} as const;

export type ListPrice = keyof typeof LIST_PRICES;

/** "$149" */
export function listPrice(key: ListPrice) {
  return formatPrice(LIST_PRICES[key], CHECKOUT_CURRENCY);
}

const PRICE_PATTERN = /\{(\w+)\}/g;
const isListPrice = (key: string): key is ListPrice => key in LIST_PRICES;

/** Fills in copy like "{program} or 3 × {programInstalment}". */
export function fillPrices(text: string) {
  return text.replace(PRICE_PATTERN, (match, key: string) =>
    isListPrice(key) ? listPrice(key) : match,
  );
}
