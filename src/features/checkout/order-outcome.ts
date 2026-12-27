import type { Order } from './schemas';

// Once the first payment is in, the order never goes back to "unpaid" (overdue: a later one is late).
const PAID_STATUSES = new Set(['active', 'overdue', 'paid', 'refunded']);

export type OrderOutcome = 'paid' | 'declined' | 'expired' | 'waiting';

/** Where the order stands: paid, failed (declined), abandoned (expired), or still waiting. */
export function orderOutcome(order: Order): OrderOutcome {
  // A later payment of a plan: the order is already active, so only the open payment says.
  if (order.payments.length > 0 && order.pendingPayment) return 'waiting';
  if (PAID_STATUSES.has(order.status)) return 'paid';
  if (order.status === 'cancelled') return 'expired';
  // A failed payment leaves nothing pending and nothing paid.
  if (!order.pendingPayment && order.payments.length === 0) return 'declined';
  return 'waiting';
}
