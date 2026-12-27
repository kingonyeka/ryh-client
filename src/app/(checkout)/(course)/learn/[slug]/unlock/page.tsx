import type { Metadata } from 'next';
import { Suspense } from 'react';

import { UnlockScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Unlock your course' };

// BC·05/06 (?plan=3 for monthly payments). A declined card comes back with ?order=// L·A3. A declined card comes back here with ?order=&declined=1.declined=1.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense>
      <UnlockScreen slug={slug} />
    </Suspense>
  );
}
