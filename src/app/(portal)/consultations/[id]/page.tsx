import type { Metadata } from 'next';

import { ConsultationScreen } from '@/features/consultations';
import { ReviewAction } from '@/features/reviews';

export const metadata: Metadata = { title: 'Your consultation' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ConsultationPage({ params }: PageProps) {
  const { id } = await params;
  return <ConsultationScreen bookingId={id} reviewAction={<ReviewAction bookingId={id} />} />;
}
