import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PickTimeScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'Pick a time' };

export default function PickTimePage() {
  return (
    // The consultation type and any held booking come from the URL, read in the browser.
    <Suspense>
      <PickTimeScreen />
    </Suspense>
  );
}
