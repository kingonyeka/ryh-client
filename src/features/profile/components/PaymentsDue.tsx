'use client';

import { useId } from 'react';

import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useAccount } from '@/hooks/useAccount';
import { formatMoney } from '@/lib/format-money';

import { formatBillingDate } from '../billing-format';
import { usePaymentsDue } from '../hooks/useBillingHistory';

/**
 * Not designed: a plan's next payment, above the billing history, with "Pay now". Nothing shows when
 * there's none, or while it loads (the history below has its own loading and error states).
 */
export function PaymentsDue() {
  const titleId = useId();
  const { data: account } = useAccount();
  const { data: due = [] } = usePaymentsDue();
  if (due.length === 0) return null;

  return (
    <section
      aria-labelledby={titleId}
      className="@container mb-6 overflow-hidden rounded-lg border border-border bg-background"
    >
      <h2 id={titleId} className="px-4 pt-5 text-subheading font-medium text-heading md:px-6">
        Payments due
      </h2>
      <ul className="mt-4">
        {due.map((payment) => (
          <li
            key={payment.orderId}
            className="flex flex-col gap-4 border-t border-border px-4 py-5 md:px-6 @xl:flex-row @xl:items-center"
          >
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-label font-semibold text-heading">
                {payment.title}
                {payment.isOverdue && (
                  <Badge tone="error" className="py-1">
                    Overdue
                  </Badge>
                )}
              </p>
              <p className="mt-1 text-caption text-muted">
                {payment.description}
                {payment.dueAt &&
                  ` · ${payment.isOverdue ? 'Was due' : 'Due'} ${formatBillingDate(payment.dueAt, account?.timeZone ?? null)}`}
              </p>
            </div>
            <p className="text-body font-bold text-heading">
              {formatMoney(payment.amount, payment.currency)}
            </p>
            <ButtonLink
              href={`/orders/${encodeURIComponent(payment.orderId)}`}
              variant={payment.isOverdue ? 'primary' : 'secondary'}
              size="sm"
            >
              Pay now
              <span className="sr-only"> for {payment.title}</span>
            </ButtonLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
