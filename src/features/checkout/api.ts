import { api } from '@/lib/api-client';

import { productListSchema } from './schemas';

// Commerce endpoints (references/api-reference.md → Payments). Products are public.

/** Every product on sale, with its prices per currency. */
export async function getProducts() {
  const { products } = productListSchema.parse(await api<unknown>('/products'));
  return products;
}
