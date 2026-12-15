import type { Metadata } from 'next';

import { ConsultationsScreen } from '@/features/consultations';

export const metadata: Metadata = { title: 'Consultations' };

export default function ConsultationsPage() {
  return <ConsultationsScreen />;
}
