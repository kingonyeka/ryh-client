// Test-only orders and receipts shaped like the commerce API (references/api-reference.md →
// Payments). No real patient data.
import type { Order, Receipt } from './schemas';

export const TEST_ORDERS: Order[] = [
  {
    id: 'order-reset',
    reference: 'ORD-C7SC8NAZ',
    status: 'active',
    currency: 'USD',
    installmentCount: 3,
    lines: [{ name: '12-Week Metabolic Reset' }],
    payments: [
      {
        id: 'pay-reset-1',
        installmentNumber: 1,
        amount: 54_900,
        receiptNumber: 'RYH-2026-000042',
        paidAt: '2026-12-01T14:41:00.000Z',
      },
    ],
  },
  {
    id: 'order-masterclass',
    reference: 'ORD-M4STERCL',
    status: 'refunded',
    currency: 'USD',
    installmentCount: 1,
    lines: [{ name: 'Metabolism Masterclass' }],
    payments: [
      {
        id: 'pay-masterclass',
        installmentNumber: 1,
        amount: 9_700,
        receiptNumber: 'RYH-2026-000051',
        paidAt: '2026-12-14T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'order-fit',
    reference: 'ORD-F1TC0NSU',
    status: 'paid',
    currency: 'USD',
    installmentCount: null,
    lines: [{ name: 'Metabolic Reset Fit Consultation' }],
    payments: [
      {
        id: 'pay-fit',
        installmentNumber: null,
        amount: 14_900,
        receiptNumber: 'RYH-2026-000031',
        paidAt: '2026-11-22T15:00:00.000Z',
      },
    ],
  },
  {
    // Never paid: no rows.
    id: 'order-pending',
    reference: 'ORD-PENDING1',
    status: 'pending_payment',
    currency: 'USD',
    installmentCount: null,
    lines: [{ name: 'Complete Course' }],
    payments: [],
  },
];

/** The receipt for the Reset's first installment. */
export const TEST_RECEIPT: Receipt = {
  receiptNumber: 'RYH-2026-000042',
  paidAt: '2026-12-01T14:41:00.000Z',
  orderReference: 'ORD-C7SC8NAZ',
  billedTo: 'test@example.com',
  currency: 'USD',
  amount: 54_900,
  refunded: 0,
  paymentMethod: 'Stripe',
  installment: { number: 1, count: 3 },
  lines: [{ name: '12-Week Metabolic Reset', amount: 164_700 }],
};
