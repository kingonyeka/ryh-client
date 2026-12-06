import type { Metadata } from 'next';

import { ABOUT_HERO, AboutPage } from '@/features/landing';

export const metadata: Metadata = {
  title: 'About',
  description: ABOUT_HERO.intro,
};

export default function AboutRoute() {
  return <AboutPage />;
}
