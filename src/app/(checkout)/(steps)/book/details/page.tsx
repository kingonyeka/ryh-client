import type { Metadata } from 'next';
import { Suspense } from 'react';

import { DetailsScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'Your details' };

export default function BookingDetailsPage() {
  return (
    // The held booking comes from the URL, read in the browser.
    <Suspense>
      <DetailsScreen />
    </Suspense>
  );
}
