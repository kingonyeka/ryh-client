import type { Metadata } from 'next';

import { COACHING_HERO, CoachingPage } from '@/features/landing';

export const metadata: Metadata = {
  title: COACHING_HERO.title,
  description: COACHING_HERO.intro,
};

export default function CoachingRoute() {
  return <CoachingPage />;
}
