import type { BadgeTone } from '@/components/ui/Badge';
import type { Installment, Order } from '@/features/checkout';

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  pending_payment: { label: 'Not paid yet', tone: 'neutral' },
  active: { label: 'Payments under way', tone: 'info' },
  overdue: { label: 'Payment overdue', tone: 'error' },
  paid: { label: 'Paid', tone: 'success' },
  refunded: { label: 'Refunded', tone: 'subtle' },
  cancelled: { label: 'Cancelled', tone: 'subtle' },
};

/** The badge beside an order's name; an unknown status shows none. */
export const orderStatus = (order: Order) => STATUS[order.status];

/** One row per payment of the order: what was paid, then what's still to pay. */
export type PaymentRow = {
  number: number;
  amount: number;
  status: 'paid' | 'overdue' | 'due' | 'cancelled';
  /** When it was paid, or when it's due; null when neither is known. */
  date: string | null;
  /** Set when there's a receipt to open. */
  paymentId?: string;
};

function rowStatus(installment: Installment): PaymentRow['status'] {
  if (installment.status === 'paid' || installment.status === 'overdue') return installment.status;
  return installment.status === 'cancelled' ? 'cancelled' : 'due';
}

export function paymentRows(order: Order): PaymentRow[] {
  return (order.installments ?? []).map((installment) => {
    const status = rowStatus(installment);
    const payment = order.payments.find(
      (item) => (item.installmentNumber ?? 1) === installment.number,
    );
    return {
      number: installment.number,
      amount: installment.amount,
      status,
      date: (status === 'paid' ? installment.paidAt : installment.dueAt) ?? null,
      ...(payment?.receiptNumber && { paymentId: payment.id }),
    };
  });
}
