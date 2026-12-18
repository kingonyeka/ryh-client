import type { Metadata } from 'next';

import { ScheduleTab } from '@/features/coaching';

export const metadata: Metadata = { title: 'Coaching · Schedule' };

export default function CoachingSchedulePage() {
  return <ScheduleTab />;
}
