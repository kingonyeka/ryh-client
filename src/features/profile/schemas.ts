import { z } from 'zod';

const channelSettingsSchema = z.object({
  email: z.boolean(),
  sms: z.boolean(),
  inApp: z.boolean(),
});

/** GET, PUT and DELETE /account/notification-preferences all return this. */
export const notificationPreferencesSchema = z.object({
  /** Keyed by topic, e.g. `visitReminders`. */
  channels: z.record(z.string(), channelSettingsSchema),
  /** Topics whose email can't be turned off. */
  required: z.array(z.string()),
  quietHours: z.object({ enabled: z.boolean(), start: z.string(), end: z.string() }),
  timeZone: z.string().nullable(),
  isDefault: z.boolean(),
});

export type ChannelSettings = z.infer<typeof channelSettingsSchema>;
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
export type QuietHours = NotificationPreferences['quietHours'];

// Payments & receipts (references/api-reference.md → Payments). Amounts are in the currency's
// smallest unit (cents, kobo).

const orderPaymentSchema = z.object({
  id: z.string(),
  /** null when the order was paid in full. */
  installmentNumber: z.number().nullish(),
  amount: z.number(),
  receiptNumber: z.string().nullish(),
  paidAt: z.string(),
});

const duePaymentSchema = z.object({
  number: z.number(),
  amount: z.number(),
  dueAt: z.string().nullish(),
  /** pending, or overdue */
  status: z.string(),
});

const orderSchema = z.object({
  id: z.string(),
  reference: z.string(),
  /** pending_payment, active, overdue, paid, cancelled or refunded. */
  status: z.string(),
  currency: z.string(),
  installmentCount: z.number().nullish(),
  lines: z.array(z.object({ name: z.string() })),
  /** Successful payments only. */
  payments: z.array(orderPaymentSchema),
  /** A plan's next payment; null once there's nothing left to pay. */
  nextInstallment: duePaymentSchema.nullish(),
});

/** GET /orders */
export const ordersSchema = z.object({ orders: z.array(orderSchema), total: z.number() });

/** GET /orders/:id/payments/:paymentId/receipt */
export const receiptSchema = z.object({
  receiptNumber: z.string(),
  paidAt: z.string(),
  orderReference: z.string(),
  /** The email the receipt goes to. */
  billedTo: z.string(),
  currency: z.string(),
  amount: z.number(),
  refunded: z.number(),
  /** "Stripe" (older payments may say "Paystack"). */
  paymentMethod: z.string(),
  installment: z.object({ number: z.number(), count: z.number() }).nullish(),
  lines: z.array(z.object({ name: z.string(), amount: z.number() })),
});

export const receiptEmailSchema = z.object({ sentTo: z.string() });

export type Order = z.infer<typeof orderSchema>;
export type Receipt = z.infer<typeof receiptSchema>;

/** POST /account/email/change or /account/phone/change → 202: where the code went, and when another can be sent. */
export const contactCodeSentSchema = z.object({
  kind: z.string().nullish(),
  sentTo: z.string(),
  expiresAt: z.string().nullish(),
  resendAvailableAt: z.string().nullish(),
});

export type ContactCodeSent = z.infer<typeof contactCodeSentSchema>;
