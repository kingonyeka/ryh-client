'use client';

import { useAccount } from '@/hooks/useAccount';

import { useBillingHistory } from './useBillingHistory';

export type HasPaidState = {
  /** Still finding out: show neither the paid nor the unpaid version yet. */
  isPending: boolean;
  hasPaid: boolean;
};

/**
 * Whether the signed-in member has paid for anything (a consultation, the program or a course):
 * at least one successful payment on an order that wasn't refunded (GET /orders). Guests haven't:
 * once a guest pays, their assessment moves to the account they get.
 *
 * TODO(api): ask the backend for a `paid` flag on GET /assessments/:id/profile (and for the PDF
 * and email endpoints to check it), then use that instead of the order history.
 */
export function useHasPaid(): HasPaidState {
  const account = useAccount();
  const history = useBillingHistory();

  if (account.isPending) return { isPending: true, hasPaid: false };
  if (!account.data) return { isPending: false, hasPaid: false };
  if (history.isPending) return { isPending: true, hasPaid: false };
  return {
    isPending: false,
    hasPaid: history.data?.some((record) => record.status === 'paid') ?? false,
  };
}
