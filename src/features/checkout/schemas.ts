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
  name: z.string(),
  /** What this product's fee counts toward later, e.g. the Fit Consultation → ['12-week-reset']. */
  creditFor: z.array(z.string()).optional(),
  prices: z.array(priceSchema),
});

export const productListSchema = z.object({ products: z.array(productSchema) });

export type Product = z.infer<typeof productSchema>;
export type ProductPrice = z.infer<typeof priceSchema>;
