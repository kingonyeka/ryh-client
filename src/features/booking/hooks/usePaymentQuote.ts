'use client';

import { useQuery } from '@tanstack/react-query';

import { buyerCountry, getQuote, useProducts } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import type { Booking } from '../schemas';

/**
 * 13: the product behind a booking ready to pay, and what it costs (US dollars, through Stripe).
 * The quote still takes a country: the member's address, else the US.
 */
export function usePaymentQuote(booking: Booking | undefined) {
  const account = useAccount();
  const products = useProducts();
  const slug = booking?.checkout?.productSlug;
  const product = products.data?.find((item) => item.slug === slug);
  const country = buyerCountry(account.data);
  const quote = useQuery({
    queryKey: ['checkout-quote', product?.id, country],
    queryFn: () => {
      // istanbul ignore next -- `enabled` waits for the product.
      if (!product) throw new Error('No product to quote.');
      return getQuote({ productId: product.id, country });
    },
    // Waits for the account, so the country is known. Failing is fine.
    enabled: Boolean(product) && !account.isPending,
  });
  return { products, product, country, quote };
}
