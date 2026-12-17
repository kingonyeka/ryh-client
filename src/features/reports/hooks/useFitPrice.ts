'use client';

import { formatPrice, priceOf, useDisplayCurrency, useProducts } from '@/features/checkout';

const FIT_SLUG = 'fit-consultation';
/** The API keeps a Fit Consultation credit for 90 days (the frames say 7). */
export const CREDIT_DAYS = 90;

/** The Fit Consultation's price in this person's currency; undefined while it loads. */
export function useFitPrice() {
  const products = useProducts();
  const currency = useDisplayCurrency();
  const price = priceOf(products.data, FIT_SLUG, currency);
  return price && formatPrice(price.unitAmount, price.currency);
}
