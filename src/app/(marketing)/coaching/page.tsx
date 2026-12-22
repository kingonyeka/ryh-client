import type { Metadata } from 'next';

import { COACHING_HERO, CoachingPage, getNextCohort, loadProgramFaqs } from '@/features/landing';

export const metadata: Metadata = {
  title: COACHING_HERO.title,
  description: COACHING_HERO.intro,
};

// Rebuilt at most hourly, so the page moves on to the next cohort once its month arrives (the
// layout's 5 minutes for the admin app's content come first).
export const revalidate = 3600;

export default async function CoachingRoute() {
  const faqs = await loadProgramFaqs();
  return <CoachingPage cohort={getNextCohort(new Date())} faqs={faqs} />;
}
