// Test-only products shaped like GET /v1/products (references/api-reference.md → Payments).
import type { Product } from './schemas';

function oneOff(
  slug: string,
  kind: string,
  name: string,
  usd: number,
  creditFor?: string[],
): Product {
  return {
    id: `id-${slug}`,
    slug,
    kind,
    name,
    ...(creditFor && { creditFor }),
    prices: [{ currency: 'USD', unitAmount: usd }],
  };
}

export const TEST_PRODUCTS: Product[] = [
  oneOff('fit-consultation', 'consultation', 'Metabolic Reset Fit Consultation', 14900, [
    '12-week-reset',
  ]),
  oneOff(
    'strategy-consultation',
    'consultation',
    'Weight & Metabolic Strategy Consultation',
    39700,
  ),
  oneOff('complete-course', 'video', 'Complete Course', 29700),
  oneOff('metabolism-masterclass', 'video', 'Metabolism Masterclass', 9700),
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
      { currency: 'NGN', unitAmount: 250000000 },
    ],
  },
];
