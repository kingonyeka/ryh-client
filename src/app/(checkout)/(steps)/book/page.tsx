import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ChooseFrame, ChooseOptionsFallback, ChooseScreen } from '@/features/booking';

export const metadata: Metadata = { title: 'Choose a consultation' };

// BK·01–03. `?only=consultations` from older links still opens it: /book lists the consultations
// only now (decision 4, 2026-12-26).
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
