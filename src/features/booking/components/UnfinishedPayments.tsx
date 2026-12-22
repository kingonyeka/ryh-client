'use client';

import { useId } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AlertTriangleIcon, ArrowRightIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { formatPrice, nextAmount, type Order } from '@/features/checkout';
import { cn } from '@/lib/utils';

import {
  useCancelUnfinished,
  useResumePayment,
  useUnfinishedPayments,
} from '../hooks/useUnfinishedPayments';
import { orderTitle } from '../resume-payment';

/** Resume and Cancel for one order, with what went wrong if either failed. */
function useOrderActions() {
  const toast = useToast();
  const resume = useResumePayment();
  const cancel = useCancelUnfinished();
  return {
    resume,
    cancel,
    onCancel: (order: Order) =>
      cancel.mutate(order, {
        onSuccess: () =>
          toast.show({
            title: 'Payment cancelled',
            description: "You weren't charged, and anything it held has been let go.",
          }),
      }),
    isBusy: (order: Order) =>
      (resume.isPending && resume.variables.id === order.id) ||
      (cancel.isPending && cancel.variables.id === order.id),
    failure: resume.isError
      ? "We couldn't open that payment. Please try again."
      : cancel.isError
        ? "We couldn't cancel that payment. Please try again."
        : undefined,
  };
}

/**
 * Not designed: Profile → Billing's "Not paid yet" card, above the plan payments. A payment started
 * and left can be finished or given up at once, without waiting for it to expire (newest fixes).
 */
export function UnfinishedPayments({ className }: { className?: string }) {
  const titleId = useId();
  const { data: orders = [] } = useUnfinishedPayments();
  const actions = useOrderActions();
  if (orders.length === 0) return null;

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        '@container overflow-hidden rounded-lg border border-border bg-background',
        className,
      )}
    >
      <h2 id={titleId} className="px-4 pt-5 text-subheading font-medium text-heading md:px-6">
        Not paid yet
      </h2>
      {actions.failure && (
        <Alert tone="error" title={actions.failure} className="mx-4 mt-4 md:mx-6" />
      )}
      <ul className="mt-4">
        {orders.map((order) => {
          const title = orderTitle(order);
          const isBusy = actions.isBusy(order);
          return (
            <li
              key={order.id}
              className="flex flex-col gap-4 border-t border-border px-4 py-5 md:px-6 @xl:flex-row @xl:items-center"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-label font-semibold text-heading">
                  {title}
                  <Badge tone="warning" className="py-1">
                    Not paid yet
                  </Badge>
                </p>
                <p className="mt-1 text-caption text-muted">
                  You started paying but didn&apos;t finish. You weren&apos;t charged.
                </p>
              </div>
              <p className="text-body font-bold text-heading">
                {formatPrice(nextAmount(order), order.currency)}
              </p>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isBusy}
                  isLoading={actions.cancel.isPending && actions.cancel.variables.id === order.id}
                  loadingLabel="Cancelling…"
                  onClick={() => actions.onCancel(order)}
                >
                  Cancel
                  <span className="sr-only"> the payment for {title}</span>
                </Button>
                <Button
                  size="sm"
                  disabled={isBusy}
                  isLoading={actions.resume.isPending && actions.resume.variables.id === order.id}
                  loadingLabel="Opening…"
                  onClick={() => actions.resume.mutate(order)}
                >
                  Resume payment
                  <span className="sr-only"> for {title}</span>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Not designed: Home's banner for the newest unfinished payment, with Resume and Cancel. */
export function UnfinishedPaymentBanner({ className }: { className?: string }) {
  const { data: orders = [] } = useUnfinishedPayments();
  const actions = useOrderActions();
  const order = orders[0];
  if (!order) return null;
  const title = orderTitle(order);

  return (
    <section
      aria-label="Unfinished payment"
      className={cn(
        'flex flex-col gap-4 rounded-lg border border-warning-400 bg-warning-subtle p-4 md:flex-row md:items-center md:p-5',
        className,
      )}
    >
      <AlertTriangleIcon className="size-6 shrink-0 text-warning-strong" />
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold text-heading">
          You have an unfinished payment for {title}
        </p>
        <p className="mt-1 text-caption text-foreground">
          {actions.failure ?? "You weren't charged. Finish it now, or cancel it."}
        </p>
      </div>
      <div className="flex gap-3">
        <Button
          variant="tertiary"
          size="sm"
          disabled={actions.isBusy(order)}
          isLoading={actions.cancel.isPending}
          loadingLabel="Cancelling…"
          onClick={() => actions.onCancel(order)}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          disabled={actions.isBusy(order)}
          isLoading={actions.resume.isPending}
          loadingLabel="Opening…"
          onClick={() => actions.resume.mutate(order)}
        >
          Resume payment
          <ArrowRightIcon className="size-4" />
        </Button>
      </div>
    </section>
  );
}
