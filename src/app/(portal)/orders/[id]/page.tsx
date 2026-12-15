import type { Metadata } from 'next';
import { Suspense } from 'react';

import { OrderScreen } from '@/features/orders';

export const metadata: Metadata = { title: 'Your order' };

type PageProps = { params: Promise<{ id: string }> };

export default async function OrderPage({ params }: PageProps) {
  const { id } = await params;
  return (
    // `?declined=1` is read in the browser.
    <Suspense>
      <OrderScreen orderId={id} />
    </Suspense>
  );
}
