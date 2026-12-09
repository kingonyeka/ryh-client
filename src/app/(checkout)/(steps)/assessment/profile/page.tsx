import type { Metadata } from 'next';

import { ProfileScreen } from '@/features/assessment';

export const metadata: Metadata = { title: 'Your Metabolic-Weight Profile' };

export default function AssessmentProfilePage() {
  return <ProfileScreen />;
}
