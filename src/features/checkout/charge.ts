import type { OrderLine } from './components/OrderSummary';
import type { Order, Quote } from './schemas';

/** What the payment page is about to charge, whichever way it was worked out. */
export type Charge = {
  currency: string;
  /** Everything, before credits (a plan's total). */
  subtotal: number;
  /** A code's money off. */
  discount?: { code: string; amount: number };
  dueToday: number;
  credit: number;
  lines: OrderLine[];
  /** Each payment after today's, for a plan. */
  later: number[];
  provider?: string;
};

/** Before there's an order: the price the API quotes. */
export function chargeFromQuote(quote: Quote): Charge {
  return {
    currency: quote.currency,
    subtotal: quote.subtotal,
    discount: quote.discount ?? undefined,
    dueToday: quote.dueToday,
    credit: quote.credit?.applied ?? 0,
    lines: quote.items.map((item) => ({ label: item.name, amount: item.unitAmount })),
    later: quote.schedule?.slice(1).map(({ amount }) => amount) ?? [],
    provider: quote.provider,
  };
}

/** The next payment of an order: the whole total when the API gives no plan. */
export function nextAmount(order: Order) {
  return order.nextInstallment?.amount ?? order.total;
}

/**
 * For an order that's waiting to be paid. Not a new quote: the order has already set the member's
 * credit aside, so a quote would leave it out and show more than will be charged.
 */
export function chargeFromOrder(order: Order): Charge {
  return {
    currency: order.currency,
    subtotal: order.subtotal ?? order.total + (order.creditApplied ?? 0),
    discount: order.discount ?? undefined,
    dueToday: nextAmount(order),
    credit: order.creditApplied ?? 0,
    lines: order.lines.map((line) => ({
      label: line.name,
      amount: line.unitAmount ?? order.total + (order.creditApplied ?? 0),
    })),
    later: order.installments?.slice(1).map(({ amount }) => amount) ?? [],
    provider: order.pendingPayment?.provider,
  };
}

/** What the last (or current) payment of an order comes to, e.g. "Confirming your $549 payment". */
export function currentAmount(order: Order) {
  return order.payments.at(-1)?.amount ?? nextAmount(order);
}
