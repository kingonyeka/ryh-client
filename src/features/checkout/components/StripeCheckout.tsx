'use client';

import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js/pure';
import { useQuery } from '@tanstack/react-query';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

export type EmbeddedPayment = { clientSecret: string; publishableKey: string };

/**
 * One Stripe.js per key. The pure entry loads js.stripe.com only when a card form is shown (user,
 * 2026-12-10: Stripe approved), not on every page. It tries twice by itself, then can be asked
 * again.
 */
function useStripe(publishableKey: string) {
  return useQuery({
    queryKey: ['stripe-js', publishableKey],
    queryFn: () => loadStripe(publishableKey),
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    // Stripe's object must stay the very same one for its form.
    structuralSharing: false,
  });
}

/** Stripe's form while it loads (and while the payment opens). */
export function CardFormSkeleton() {
  return (
    <SkeletonGroup label="Loading the card form" className="flex min-h-96 flex-col gap-5">
      <Skeleton className="h-12" />
      <div>
        <Skeleton className="h-4 w-28 rounded-sm" />
        <Skeleton className="mt-2 h-11" />
        <Skeleton className="mt-2 h-11" />
      </div>
      <div>
        <Skeleton className="h-4 w-36 rounded-sm" />
        <Skeleton className="mt-2 h-11" />
      </div>
      <Skeleton className="h-12" />
    </SkeletonGroup>
  );
}

/** 13: Stripe's own card form (Embedded Checkout). When paid, Stripe returns to /checkout/complete. */
export function StripeCheckout({ clientSecret, publishableKey }: EmbeddedPayment) {
  const stripe = useStripe(publishableKey);

  if (stripe.isError) {
    return (
      <Alert tone="error" title="The card form didn't load">
        You weren&apos;t charged. Check your connection, and turn off any ad blocker for this page,
        then try again.
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 flex"
          isLoading={stripe.isFetching}
          loadingLabel="Loading the card form…"
          onClick={() => void stripe.refetch()}
        >
          Try again
        </Button>
      </Alert>
    );
  }
  if (stripe.isPending) return <CardFormSkeleton />;
  return (
    <EmbeddedCheckoutProvider stripe={stripe.data} options={{ clientSecret }}>
      <EmbeddedCheckout className="min-h-96" />
    </EmbeddedCheckoutProvider>
  );
}
