import type { Metadata } from 'next';

import { ReplaysTab } from '@/features/coaching';

export const metadata: Metadata = { title: 'Coaching · Replays' };

export default function CoachingReplaysPage() {
  return <ReplaysTab />;
}
