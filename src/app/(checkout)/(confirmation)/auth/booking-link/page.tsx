import type { Metadata } from 'next';
import { Suspense } from 'react';

import { BookingLinkScreen } from '@/features/auth';

export const metadata: Metadata = { title: "Confirm it's you" };

export default function BookingLinkPage() {
  return (
    // The link's token comes from the URL (the API's "You're booked" email), read in the browser.
    <Suspense>
      <BookingLinkScreen />
    </Suspense>
  );
}
