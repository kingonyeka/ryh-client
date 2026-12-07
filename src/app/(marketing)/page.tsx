import type { Metadata } from 'next';

import { getNextCohort, LandingPage } from '@/features/landing';

export const metadata: Metadata = {
  title: { absolute: 'Reclaim Your Health' },
};

// Rebuilt at most hourly, so the 12-week section moves on to the next cohort once its month arrives.
export const revalidate = 3600;

export default function HomePage() {
  return <LandingPage cohort={getNextCohort(new Date())} />;
}
