import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: { absolute: 'Reclaim Your Health' },
};

export default function LandingPage() {
  return <ComingSoon />;
}
