import type { Metadata } from 'next';

import { NotificationSettings } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Notification settings',
};

export default function NotificationSettingsPage() {
  return <NotificationSettings />;
}
