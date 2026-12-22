import type { Metadata } from 'next';
import { Suspense } from 'react';

import { RateVisitScreen } from '@/features/reviews';

export const metadata: Metadata = { title: 'Rate your consultation' };

type PageProps = { params: Promise<{ id: string }> };

export default async function RateVisitPage({ params }: PageProps) {
  const { id } = await params;
  return (
    // The stars tapped on Call ended are in the URL, read in the browser.
    <Suspense>
      <RateVisitScreen bookingId={id} />
    </Suspense>
  );
}
