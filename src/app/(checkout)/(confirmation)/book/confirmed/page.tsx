import type { Metadata } from 'next';
import { Suspense } from 'react';

import { BookedScreen } from '@/features/booking';

export const metadata: Metadata = { title: "You're booked" };

export default function BookedPage() {
  return (
    // The booking comes from the URL, read in the browser.
    <Suspense>
      <BookedScreen />
    </Suspense>
  );
}
