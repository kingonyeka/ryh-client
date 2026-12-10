import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PaymentScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'Pay securely' };

export default function Page() {
  return (
    // The booking (and any declined order) comes from the URL, read in the browser.
    <Suspense>
      <PaymentScreen />
    </Suspense>
  );
}
