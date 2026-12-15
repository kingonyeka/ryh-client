import type { Metadata } from 'next';

import { ConsultationScreen } from '@/features/consultations';

export const metadata: Metadata = { title: 'Your consultation' };

type PageProps = { params: Promise<{ id: string }> };

export default async function ConsultationPage({ params }: PageProps) {
  const { id } = await params;
  return <ConsultationScreen bookingId={id} />;
}
