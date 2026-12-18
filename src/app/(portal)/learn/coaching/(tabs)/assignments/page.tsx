import type { Metadata } from 'next';

import { AssignmentsTab } from '@/features/coaching';

export const metadata: Metadata = { title: 'Coaching · Assignments' };

export default function CoachingAssignmentsPage() {
  return <AssignmentsTab />;
}
