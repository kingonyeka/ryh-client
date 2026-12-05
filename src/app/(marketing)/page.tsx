import type { Metadata } from 'next';

import { LandingPage } from '@/features/landing';

export const metadata: Metadata = {
  title: { absolute: 'Reclaim Your Health' },
};

export default function HomePage() {
  return <LandingPage />;
}
