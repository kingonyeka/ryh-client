import { api } from '@/lib/api-client';

import { guestHeaders, setGuestSession } from './guest-tokens';
import {
  checkoutResponseSchema,
  creditListSchema,
  installmentPaymentSchema,
  orderListSchema,
  orderSchema,
  productListSchema,
  quoteSchema,
} from './schemas';

// Commerce endpoints (references/api-reference.md → Payments). Products and quotes are public;
// orders need the member's token or, for guests, the order token from checkout.

/** Every product on sale, with its prices per currency. */
export async function getProducts() {
  const { products } = productListSchema.parse(await api<unknown>('/products', { auth: false }));
  return products;
}

/** The member's credits, e.g. a Fit Consultation's fee toward the 12-week program. */
export async function getCredits() {
  return creditListSchema.parse(await api<unknown>('/credits')).credits;
}

/** The price to show before paying, in the currency `country` pays in (and for a plan). */
export async function getQuote({
  productId,
  country,
  installments,
  discountCode,
}: {
  productId: string;
  country: string;
  installments?: number;
  /** "Apply": the code is checked here, and sent again with the checkout. */
  discountCode?: string;
}) {
  const query = new URLSearchParams({ productId, country });
  if (installments) query.set('installments', String(installments));
  if (discountCode) query.set('discountCode', discountCode);
  return quoteSchema.parse(await api<unknown>(`/checkout/quote?${query.toString()}`));
}

export type CheckoutRequest = {
  country: string;
  /** 1 (default) = pay in full; 3 = three monthly payments. */
  installments?: number;
  items: { productId: string; metadata?: Record<string, string> }[];
  /** A code the quote accepted ("Apply"). */
  discountCode?: string;
  /** Guests only: who's paying. */
  guest?: { fullName: string; email: string; phone: string | null } | null;
};

/**
 * "Pay": creates the order and its first payment. One `idempotencyKey` per click, reused on a
 * retry, so the order is never created twice. A guest's order token is kept for this tab.
 */
export async function createCheckout(request: CheckoutRequest, idempotencyKey: string) {
  const { guest, ...rest } = request;
  const result = checkoutResponseSchema.parse(
    await api<unknown>('/checkout', {
      method: 'POST',
      body: guest ? request : rest,
      idempotencyKey,
    }),
  );
  if (result.guestToken) setGuestSession({ orderToken: result.guestToken });
  return result;
}

const orderPath = (id: string) => `/orders/${encodeURIComponent(id)}`;

export async function getOrder(id: string) {
  return orderSchema.parse(
    await api<unknown>(orderPath(id), { headers: guestHeaders('orderToken') }),
  );
}

/** The return page: asks the provider now instead of waiting for its webhook. */
export async function syncOrder(id: string) {
  return orderSchema.parse(
    await api<unknown>(`${orderPath(id)}/sync`, {
      method: 'POST',
      headers: guestHeaders('orderToken'),
    }),
  );
}

/** How many unfinished orders to fetch: a member rarely has more than one. */
const UNPAID_SHOWN = 10;

/** Orders still waiting to be paid ("Not paid yet"), newest first. */
export async function getUnpaidOrders() {
  const query = new URLSearchParams({ status: 'pending_payment', limit: String(UNPAID_SHOWN) });
  return orderListSchema.parse(await api<unknown>(`/orders?${query.toString()}`)).orders;
}

/** Gives up an order that was never paid: its credit goes back, and what it held is let go. */
export async function cancelOrder(id: string) {
  return orderSchema.parse(
    await api<unknown>(`${orderPath(id)}/cancel`, {
      method: 'POST',
      headers: guestHeaders('orderToken'),
    }),
  );
}

/**
 * Pays one installment of an order (1 = the first): "Pay now", a retry after a declined card, or
 * going back to a payment that wasn't finished (the API then answers with the same checkout).
 */
export async function payInstallment(orderId: string, installment: number, idempotencyKey: string) {
  const { payment } = installmentPaymentSchema.parse(
    await api<unknown>(`${orderPath(orderId)}/installments/${installment}/pay`, {
      method: 'POST',
      headers: guestHeaders('orderToken'),
      idempotencyKey,
    }),
  );
  return payment;
}
