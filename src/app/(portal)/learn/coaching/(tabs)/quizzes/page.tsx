import type { Metadata } from 'next';

import { QuizzesTab } from '@/features/coaching';

export const metadata: Metadata = { title: 'Coaching · Quizzes' };

export default function CoachingQuizzesPage() {
  return <QuizzesTab />;
}
