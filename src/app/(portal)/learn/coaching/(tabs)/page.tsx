import type { Metadata } from 'next';

import { CoachingHome } from '@/features/coaching';

export const metadata: Metadata = { title: 'Coaching' };

export default function CoachingPage() {
  return <CoachingHome />;
}
