import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SafetyCheckScreen } from '@/features/enrollment';

export const metadata: Metadata = { title: 'Safety check' };

export default function Page() {
  return (
    // Which question is in the URL, read in the browser.
    <Suspense>
      <SafetyCheckScreen />
    </Suspense>
  );
}
