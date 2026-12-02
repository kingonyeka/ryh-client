import type { ReactNode } from 'react';

import { ProfileLayout } from '@/features/profile';

export default function ProfileSettingsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <ProfileLayout>{children}</ProfileLayout>;
}
