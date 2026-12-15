import type { Metadata } from 'next';

import { VisitScreen } from '@/features/visit';

export const metadata: Metadata = { title: 'Your call' };

type PageProps = { params: Promise<{ id: string }> };

export default async function VisitPage({ params }: PageProps) {
  const { id } = await params;
  return <VisitScreen bookingId={id} />;
}
