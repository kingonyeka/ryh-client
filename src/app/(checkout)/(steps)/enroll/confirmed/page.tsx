import type { Metadata } from 'next';
import { Suspense } from 'react';

import { EnrolledScreen } from '@/features/enrollment';

export const metadata: Metadata = { title: "You're in" };

export default function Page() {
  return (
    // The order comes from the URL, read in the browser.
    <Suspense>
      <EnrolledScreen />
    </Suspense>
  );
}
