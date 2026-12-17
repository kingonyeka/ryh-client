import type { Metadata } from 'next';

import { AssessmentReportScreen } from '@/features/reports';

export const metadata: Metadata = { title: 'Your assessment summary' };

export default function AssessmentReportPage() {
  return <AssessmentReportScreen />;
}
