import type { Metadata } from 'next';

import { ReviewScreen } from '@/features/assessment';

export const metadata: Metadata = { title: 'Review your answers' };

export default function AssessmentReviewPage() {
  return <ReviewScreen />;
}
