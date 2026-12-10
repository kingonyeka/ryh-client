'use client';

import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js/pure';

// One Stripe.js per key. The pure entry loads js.stripe.com only when a card form is shown
// (user, 2026-12-10: Stripe approved), not on every page.
const stripeByKey = new Map<string, ReturnType<typeof loadStripe>>();

function stripeFor(publishableKey: string) {
  let stripe = stripeByKey.get(publishableKey);
  if (!stripe) {
    stripe = loadStripe(publishableKey);
    stripeByKey.set(publishableKey, stripe);
  }
  return stripe;
}

export type EmbeddedPayment = { clientSecret: string; publishableKey: string };

/** 13: Stripe's own card form (Embedded Checkout). When paid, Stripe returns to /checkout/complete. */
export function StripeCheckout({ clientSecret, publishableKey }: EmbeddedPayment) {
  return (
    <EmbeddedCheckoutProvider stripe={stripeFor(publishableKey)} options={{ clientSecret }}>
      <EmbeddedCheckout className="min-h-96" />
    </EmbeddedCheckoutProvider>
  );
}
