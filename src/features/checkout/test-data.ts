// Test-only products shaped like GET /v1/products (references/api-reference.md → Payments).
import type { Order, Payment, Product, Quote } from './schemas';

function oneOff(
  slug: string,
  kind: string,
  name: string,
  usd: number,
  ngn: number,
  creditFor?: string[],
): Product {
  return {
    id: `id-${slug}`,
    slug,
    kind,
    name,
    ...(creditFor && { creditFor }),
    prices: [
      { currency: 'USD', unitAmount: usd },
      { currency: 'NGN', unitAmount: ngn },
    ],
  };
}

export const TEST_PRODUCTS: Product[] = [
  oneOff('fit-consultation', 'consultation', 'Metabolic Reset Fit Consultation', 14900, 7_500_000, [
    '12-week-reset',
  ]),
  oneOff(
    'strategy-consultation',
    'consultation',
    'Weight & Metabolic Strategy Consultation',
    39700,
    20_000_000,
  ),
  oneOff('complete-course', 'video', 'Complete Course', 29700, 15_000_000),
  oneOff('metabolism-masterclass', 'video', 'Metabolism Masterclass', 9700, 5_000_000),
  {
    id: 'id-12-week-reset',
    slug: '12-week-reset',
    kind: 'program',
    name: '12-Week Metabolic Reset',
    prices: [
      {
        currency: 'USD',
        unitAmount: 149700,
        plans: [
          { installments: 1, amount: 149700, total: 149700 },
          { installments: 3, amount: 54900, total: 164700 },
        ],
      },
      {
        currency: 'NGN',
        unitAmount: 75_000_000,
        plans: [
          { installments: 1, amount: 75_000_000, total: 75_000_000 },
          { installments: 3, amount: 27_500_000, total: 82_500_000 },
        ],
      },
    ],
  },
];

/** A Fit Consultation quote in USD (Stripe). */
export const TEST_QUOTE: Quote = {
  currency: 'USD',
  country: 'US',
  provider: 'stripe',
  checkoutMode: 'embedded',
  items: [
    {
      productId: 'id-fit-consultation',
      slug: 'fit-consultation',
      name: 'Metabolic Reset Fit Consultation',
      unitAmount: 14900,
    },
  ],
  subtotal: 14900,
  credit: null,
  total: 14900,
  dueToday: 14900,
};

/** Stripe: mount its form with the client secret (the only kind of payment the app opens). */
export const EMBEDDED_PAYMENT: Payment = {
  id: 'pay-1',
  provider: 'stripe',
  amount: 14900,
  currency: 'USD',
  mode: 'embedded',
  clientSecret: 'cs_test_secret',
  publishableKey: 'pk_test_key',
};

/** Anything but Stripe's form (another provider's page): the app refuses to open it. */
export const NOT_STRIPE_PAYMENT: Payment = {
  ...EMBEDDED_PAYMENT,
  provider: 'paystack',
  mode: 'redirect',
  clientSecret: null,
  publishableKey: null,
};

export const TEST_BOOKING_ID = '11111111-1111-4111-8111-111111111111';

/** A consultation order; override `status`, `pendingPayment` and `payments` per state. */
export function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'order-1',
    reference: 'ORD-C7SC8NAZ',
    status: 'pending_payment',
    currency: 'USD',
    total: 14900,
    lines: [
      {
        name: 'Metabolic Reset Fit Consultation',
        kind: 'consultation',
        metadata: { bookingId: TEST_BOOKING_ID },
      },
    ],
    pendingPayment: { id: 'pay-1', provider: 'stripe', mode: 'embedded' },
    payments: [],
    ...overrides,
  };
}
