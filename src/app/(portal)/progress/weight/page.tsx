import type { Metadata } from 'next';

import { WeightJourneyScreen } from '@/features/progress';

export const metadata: Metadata = { title: 'My weight journey' };

export default function WeightJourneyPage() {
  return <WeightJourneyScreen />;
}
