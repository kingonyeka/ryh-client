import type { Metadata } from 'next';

import { ProfileOverview } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Profile & settings',
};

export default function ProfilePage() {
  return <ProfileOverview />;
}
