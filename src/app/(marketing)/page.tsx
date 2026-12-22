import type { Metadata } from 'next';

import { getNextCohort, LandingPage, loadHomeContent } from '@/features/landing';

export const metadata: Metadata = {
  title: { absolute: 'Reclaim Your Health' },
};

// Rebuilt at most hourly, so the 12-week section moves on to the next cohort once its month
// arrives (the layout's 5 minutes for the admin app's content come first).
export const revalidate = 3600;

export default async function HomePage() {
  const { faqs, reviews } = await loadHomeContent();
  return <LandingPage cohort={getNextCohort(new Date())} faqs={faqs} reviews={reviews} />;
}
