import type { ReactNode } from 'react';

import { LoginShell } from '@/features/auth';

export default function LogInLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <LoginShell>{children}</LoginShell>;
}
