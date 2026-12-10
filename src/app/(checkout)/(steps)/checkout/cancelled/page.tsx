import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PaymentCancelledScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'Payment cancelled' };

export default function Page() {
  return (
    // The payment provider sends people back here with ?order=, read in the browser.
    <Suspense>
      <PaymentCancelledScreen />
    </Suspense>
  );
}
