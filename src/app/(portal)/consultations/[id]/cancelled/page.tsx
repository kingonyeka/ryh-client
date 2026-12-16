import type { Metadata } from 'next';

import { CancelledScreen } from '@/features/consultations';

export const metadata: Metadata = { title: 'Visit cancelled' };

type PageProps = { params: Promise<{ id: string }> };

export default async function CancelledPage({ params }: PageProps) {
  const { id } = await params;
  return <CancelledScreen bookingId={id} />;
}
