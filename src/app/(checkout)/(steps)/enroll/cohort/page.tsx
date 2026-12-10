import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CohortScreen } from '@/features/enrollment';

export const metadata: Metadata = { title: 'Join the 12-Week Metabolic Reset' };

export default function Page() {
  return (
    // Members only: the account is checked in the browser.
    <Suspense>
      <CohortScreen />
    </Suspense>
  );
}
