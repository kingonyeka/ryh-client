import type { Metadata } from 'next';
import { Suspense } from 'react';

import { RescheduledScreen } from '@/features/consultations';

export const metadata: Metadata = { title: 'Rescheduled' };

type PageProps = { params: Promise<{ id: string }> };

export default async function RescheduledPage({ params }: PageProps) {
  const { id } = await params;
  return (
    // What the steps hand each other is in the URL, read in the browser.
    <Suspense>
      <RescheduledScreen bookingId={id} />
    </Suspense>
  );
}
