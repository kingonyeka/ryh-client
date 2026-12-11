import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PaymentProcessingScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'Processing your payment' };

export default function Page() {
  return (
    // The payment provider sends people back here with ?order=, read in the browser.
    <Suspense>
      <PaymentProcessingScreen />
    </Suspense>
  );
}
