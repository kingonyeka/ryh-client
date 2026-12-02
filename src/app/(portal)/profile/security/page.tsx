import type { Metadata } from 'next';

import { SectionComingSoon } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Security',
};

// Placeholder until its slice in references/profile/plan.md is built.
export default function SecuritySettingsPage() {
  return <SectionComingSoon title="Change password" />;
}
