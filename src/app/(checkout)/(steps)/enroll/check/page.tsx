import type { Metadata } from 'next';
import { Suspense } from 'react';

import { SafetyCheckScreen } from '@/features/enrollment';

export const metadata: Metadata = { title: 'Before you start' };

export default function Page() {
  return (
    // Members only: the account is checked in the browser.
    <Suspense>
      <SafetyCheckScreen />
    </Suspense>
  );
}
