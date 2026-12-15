import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CallEndedScreen } from '@/features/visit';

export const metadata: Metadata = { title: 'Call ended' };

type PageProps = { params: Promise<{ id: string }> };

export default async function CallEndedPage({ params }: PageProps) {
  const { id } = await params;
  return (
    // How long the call was is in the URL, read in the browser.
    <Suspense>
      <CallEndedScreen bookingId={id} />
    </Suspense>
  );
}
