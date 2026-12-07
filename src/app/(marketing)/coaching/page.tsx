import type { Metadata } from 'next';

import { COACHING_HERO, CoachingPage, getNextCohort } from '@/features/landing';

export const metadata: Metadata = {
  title: COACHING_HERO.title,
  description: COACHING_HERO.intro,
};

// Rebuilt at most hourly, so the page moves on to the next cohort once its month arrives.
export const revalidate = 3600;

export default function CoachingRoute() {
  return <CoachingPage cohort={getNextCohort(new Date())} />;
}
