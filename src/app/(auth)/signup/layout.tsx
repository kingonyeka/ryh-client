import type { ReactNode } from 'react';

import { SignupProvider, SignupShell } from '@/features/signup';

export default function SignupLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <SignupProvider>
      <SignupShell>{children}</SignupShell>
    </SignupProvider>
  );
}
