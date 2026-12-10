import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ProgramPaymentScreen } from '@/features/enrollment';

export const metadata: Metadata = { title: 'Pay securely' };

export default function Page() {
  return (
    // The held place (and any declined order) comes from the URL, read in the browser.
    <Suspense>
      <ProgramPaymentScreen />
    </Suspense>
  );
}
