import type { Metadata } from 'next';
import { Suspense } from 'react';

import { UnlockedScreen } from '@/features/learning';

export const metadata: Metadata = { title: "You're in" };

// L·A4, after paying (?order= from the return page).
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense>
      <UnlockedScreen slug={slug} />
    </Suspense>
  );
}
