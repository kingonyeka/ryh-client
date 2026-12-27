import type { Metadata } from 'next';
import { Suspense } from 'react';

import { UnlockedScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Your course' };

// BC·07–09, after paying (?order= from the return page): confirming, unlocked or declined.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense>
      <UnlockedScreen slug={slug} />
    </Suspense>
  );
}
