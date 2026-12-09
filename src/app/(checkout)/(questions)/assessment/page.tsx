import type { Metadata } from 'next';

import { AssessmentIntro } from '@/features/assessment';

export const metadata: Metadata = {
  title: 'Your health assessment',
  description: 'Six short questions so Dr. Dieter can see where to start. Free, under 2 minutes.',
};

export default function AssessmentIntroPage() {
  return <AssessmentIntro />;
}
