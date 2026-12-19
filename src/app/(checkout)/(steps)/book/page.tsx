import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ChooseFrame, ChooseOptionsFallback, ChooseScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'How would you like to start?' };

export default function BookPage() {
  return (
    <ChooseFrame>
      {/* The selection lives in ?option=, read in the browser. */}
      <Suspense fallback={<ChooseOptionsFallback />}>
        <ChooseScreen />
      </Suspense>
    </ChooseFrame>
  );
}
