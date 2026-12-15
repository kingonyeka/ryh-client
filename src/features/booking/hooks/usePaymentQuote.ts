'use client';

import { useQuery } from '@tanstack/react-query';

import { countryFromTimeZone, getQuote, useProducts } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import type { Booking } from '../schemas';

/**
 * 13: the product behind a booking ready to pay, and what it costs in the buyer's currency.
 * The country (and so the currency and provider) is the member's address, or for guests and members
 * without one a guess from the booking's time zone.
 */
export function usePaymentQuote(booking: Booking | undefined) {
  const account = useAccount();
  const products = useProducts();
  const slug = booking?.checkout?.productSlug;
  const product = products.data?.find((item) => item.slug === slug);
  const country = account.data?.address?.country ?? countryFromTimeZone(booking?.timeZone);
  const quote = useQuery({
    queryKey: ['checkout-quote', product?.id, country],
    queryFn: () => {
      // istanbul ignore next -- `enabled` waits for the product.
      if (!product) throw new Error('No product to quote.');
      return getQuote({ productId: product.id, country });
    },
    // Waits for the account, so the price never changes currency on screen. Failing is fine.
    enabled: Boolean(product) && !account.isPending,
  });
  return { products, product, country, quote };
}
