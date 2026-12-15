import type { Metadata } from 'next';
import { Suspense } from 'react';

import { RescheduleScreen } from '@/features/consultations';

export const metadata: Metadata = { title: 'Pick a new time' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ReschedulePage({ params }: PageProps) {
  const { id } = await params;
  return (
    // What the steps hand each other is in the URL, read in the browser.
    <Suspense>
      <RescheduleScreen bookingId={id} />
    </Suspense>
  );
}
