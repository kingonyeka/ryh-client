import type { Metadata } from 'next';

import { SectionComingSoon } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Notification settings',
};

// Placeholder until its slice in references/profile/plan.md is built.
export default function NotificationSettingsPage() {
  return <SectionComingSoon title="Notifications" />;
}
