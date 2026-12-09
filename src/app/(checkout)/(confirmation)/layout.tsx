import type { ReactNode } from 'react';

import { ConfirmationHeader, SiteFooter } from '@/features/checkout';

export default function ConfirmationLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <ConfirmationHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
