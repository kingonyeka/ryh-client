import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ConfirmRescheduleScreen } from '@/features/consultations';

export const metadata: Metadata = { title: 'Confirm your new time' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ConfirmReschedulePage({ params }: PageProps) {
  const { id } = await params;
  return (
    // What the steps hand each other is in the URL, read in the browser.
    <Suspense>
      <ConfirmRescheduleScreen bookingId={id} />
    </Suspense>
  );
}
