import type { Order } from './schemas';
import type { BillingRecord, PaymentDue } from './types';

const REFUNDED = 'refunded';

/** Orders with a plan under way; an unpaid first payment belongs to its own checkout. */
const PLAN_STATUSES = new Set(['active', 'overdue']);
const OVERDUE = 'overdue';

const orderTitle = (order: Order) => order.lines.map((line) => line.name).join(', ');

/** The next payment of every plan under way, the most urgent first. */
export function toPaymentsDue(orders: readonly Order[]): PaymentDue[] {
  return orders
    .flatMap((order) => {
      const next = order.nextInstallment;
      if (!next || !PLAN_STATUSES.has(order.status)) return [];
      return [
        {
          orderId: order.id,
          title: orderTitle(order),
          description: `Payment ${next.number} of ${order.installmentCount ?? next.number}`,
          amount: next.amount,
          currency: order.currency,
          dueAt: next.dueAt ?? null,
          isOverdue: next.status === OVERDUE,
        },
      ];
    })
    .sort((a, b) => (a.dueAt ?? '').localeCompare(b.dueAt ?? ''));
}

/** PY·01's rows: every successful payment of every order, newest first. */
export function toBillingRecords(orders: readonly Order[]): BillingRecord[] {
  return orders
    .flatMap((order) =>
      order.payments.map((payment) => ({
        id: payment.id,
        orderId: order.id,
        paidAt: payment.paidAt,
        title: orderTitle(order),
        description:
          payment.installmentNumber && order.installmentCount && order.installmentCount > 1
            ? `Payment ${payment.installmentNumber} of ${order.installmentCount}`
            : `Order ${order.reference}`,
        amount: payment.amount,
        currency: order.currency,
        status: order.status === REFUNDED ? ('refunded' as const) : ('paid' as const),
        hasReceipt: Boolean(payment.receiptNumber),
      })),
    )
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}
