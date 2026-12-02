import type { ReactNode } from 'react';

import { LoginProvider, LoginShell } from '@/features/auth';

export default function LogInLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <LoginProvider>
      <LoginShell>{children}</LoginShell>
    </LoginProvider>
  );
}
