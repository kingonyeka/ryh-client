import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ChooseFrame, ChooseOptionsFallback, ChooseScreen } from '@/features/booking';
import { CONSULTATIONS_ONLY, ONLY_PARAM } from '@/features/checkout';

export const metadata: Metadata = { title: 'How would you like to start?' };

type BookPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BookPage({ searchParams }: BookPageProps) {
  // "Book a consultation" buttons open Choose with the consultations alone.
  const isConsultationsOnly = (await searchParams)[ONLY_PARAM] === CONSULTATIONS_ONLY;
  return (
    <ChooseFrame isConsultationsOnly={isConsultationsOnly}>
      {/* The selection lives in ?option=, read in the browser. */}
      <Suspense fallback={<ChooseOptionsFallback />}>
        <ChooseScreen />
      </Suspense>
    </ChooseFrame>
  );
}
