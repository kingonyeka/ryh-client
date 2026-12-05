import type { Metadata } from 'next';

import { PRODUCTS_HERO, ProductsPage } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Products',
  description: PRODUCTS_HERO.intro,
};

export default function ProductsRoute() {
  return <ProductsPage />;
}
