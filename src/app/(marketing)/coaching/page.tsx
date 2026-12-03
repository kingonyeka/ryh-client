import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: '12-Week Metabolic Reset',
  description: 'Weekly live group coaching with Dr. Dieter in a cohort capped at 12.',
};

// Placeholder so the header and footer links work until this page is built.
export default function CoachingPage() {
  return <ComingSoon title="12-Week Metabolic Reset" />;
}
