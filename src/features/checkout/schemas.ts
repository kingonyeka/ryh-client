import { z } from 'zod';

// Commerce products (references/api-reference.md → Payments). Money is in the smallest unit
// (cents for USD).

const planSchema = z.object({ installments: z.number(), amount: z.number(), total: z.number() });

const priceSchema = z.object({
  currency: z.string(),
  unitAmount: z.number(),
  plans: z.array(planSchema).optional(),
});

export const productSchema = z.object({
  id: z.string(),
  slug: z.string(),
  kind: z.string(),
  /** What it sells, e.g. a course's slug for `kind: course`. */
  refId: z.string().optional(),
  name: z.string(),
  /** What this product's fee counts toward later, e.g. the Fit Consultation → ['12-week-reset']. */
  creditFor: z.array(z.string()).optional(),
  prices: z.array(priceSchema),
});

export const productListSchema = z.object({ products: z.array(productSchema) });

export type Product = z.infer<typeof productSchema>;
export type ProductPrice = z.infer<typeof priceSchema>;

/** GET /credits: usable ones, soonest to expire first. */
export const creditListSchema = z.object({
  credits: z.array(
    z.object({
      id: z.string(),
      currency: z.string(),
      remaining: z.number(),
      /** The products it can be spent on. */
      appliesTo: z.array(z.object({ slug: z.string() })),
      expiresAt: z.string().nullable(),
    }),
  ),
});

export type Credit = z.infer<typeof creditListSchema>['credits'][number];

// Checkout and orders (references/api-reference.md → Payments).

/** A discount code taken off before credits. */
const discountSchema = z.object({ code: z.string(), amount: z.number() });

/** GET /checkout/quote: what will be charged, in the buyer's currency. */
export const quoteSchema = z.object({
  currency: z.string(),
  country: z.string(),
  /** Always stripe now (user, 2026-12-21). */
  provider: z.string(),
  checkoutMode: z.string(),
  items: z.array(
    z.object({ productId: z.string(), slug: z.string(), name: z.string(), unitAmount: z.number() }),
  ),
  subtotal: z.number(),
  credit: z.object({ available: z.number(), applied: z.number() }).nullish(),
  /** A code from "Apply": "20% off", in cents off before credits. */
  discount: discountSchema.extend({ label: z.string().nullish() }).nullish(),
  total: z.number(),
  dueToday: z.number(),
  installments: z.number().nullish(),
  /** Each payment of an installment plan: the first (minus credits), then the rest. */
  schedule: z.array(z.object({ number: z.number(), amount: z.number() })).nullish(),
});

/**
 * A payment to finish: Stripe's form on our page (`embedded`, the only kind the app opens), or
 * `none` when a code left nothing to pay (the order is paid already).
 */
export const paymentSchema = z.object({
  id: z.string(),
  provider: z.string(),
  amount: z.number(),
  currency: z.string(),
  mode: z.string(),
  clientSecret: z.string().nullish(),
  publishableKey: z.string().nullish(),
});

/** One payment of an order: the only one when paid in full, or 1 of 3. */
const installmentSchema = z.object({
  number: z.number(),
  amount: z.number(),
  /** null until the first payment sets the dates. */
  dueAt: z.string().nullish(),
  /** pending, paid, overdue or cancelled */
  status: z.string(),
  paidAt: z.string().nullish(),
});

export const orderSchema = z.object({
  id: z.string(),
  reference: z.string(),
  /** pending_payment, active, overdue, paid, cancelled or refunded */
  status: z.string(),
  currency: z.string(),
  /** Before credits. */
  subtotal: z.number().nullish(),
  total: z.number(),
  discount: discountSchema.nullish(),
  /** Credits taken off the first payment; kept for this order until it's paid or cancelled. */
  creditApplied: z.number().nullish(),
  /** What has gone through so far (the first payment of a plan). */
  amountPaid: z.number().nullish(),
  /** 3 for a plan of 3 payments; null or 1 when paid in full. */
  installmentCount: z.number().nullish(),
  lines: z.array(
    z.object({
      name: z.string(),
      kind: z.string(),
      /** What the line sells, e.g. a course's slug. */
      refId: z.string().nullish(),
      unitAmount: z.number().nullish(),
      /** What the selling service passed in, e.g. `bookingId`. */
      metadata: z.record(z.string(), z.unknown()).nullish(),
    }),
  ),
  installments: z.array(installmentSchema).nullish(),
  /** The one to pay next; null once everything is paid, cancelled or refunded. */
  nextInstallment: installmentSchema.nullish(),
  /** An unfinished checkout (null once it failed or expired). */
  pendingPayment: z
    .object({
      id: z.string(),
      provider: z.string(),
      mode: z.string(),
      /** The checkout link stops working here, and the order is cancelled. */
      expiresAt: z.string().nullish(),
    })
    .nullish(),
  /** Successful payments only. */
  payments: z.array(
    z.object({
      id: z.string(),
      amount: z.number(),
      installmentNumber: z.number().nullish(),
      receiptNumber: z.string().nullish(),
      paidAt: z.string().nullish(),
    }),
  ),
});

/** GET /orders?status=pending_payment: orders still waiting for their first payment. */
export const orderListSchema = z.object({ orders: z.array(orderSchema), total: z.number() });

/** POST /checkout → 201 */
export const checkoutResponseSchema = z.object({
  order: orderSchema,
  payment: paymentSchema,
  /** Guests only: sent back as X-Order-Token. */
  guestToken: z.string().nullish(),
});

export const installmentPaymentSchema = z.object({ payment: paymentSchema });

export type Quote = z.infer<typeof quoteSchema>;
export type Payment = z.infer<typeof paymentSchema>;
export type Order = z.infer<typeof orderSchema>;
export type Installment = z.infer<typeof installmentSchema>;
