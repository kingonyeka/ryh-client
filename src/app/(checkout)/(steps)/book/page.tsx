import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ChooseScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'How would you like to start?' };

export default function BookPage() {
  return (
    // The selection lives in ?option=, read in the browser.
    <Suspense>
      <ChooseScreen />
    </Suspense>
  );
}
