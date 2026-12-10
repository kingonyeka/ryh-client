import type { Order } from './schemas';
import type { BillingRecord } from './types';

const REFUNDED = 'refunded';

/** PY·01's rows: every successful payment of every order, newest first. */
export function toBillingRecords(orders: readonly Order[]): BillingRecord[] {
  return orders
    .flatMap((order) =>
      order.payments.map((payment) => ({
        id: payment.id,
        orderId: order.id,
        paidAt: payment.paidAt,
        title: order.lines.map((line) => line.name).join(', '),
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
