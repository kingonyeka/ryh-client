import type { Metadata } from 'next';

import { DoneScreen } from '@/features/assessment';

export const metadata: Metadata = { title: 'All done' };

export default function AssessmentDonePage() {
  return <DoneScreen />;
}
