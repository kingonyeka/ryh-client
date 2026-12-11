import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { ConfirmationHeader, SiteFooter } from '@/features/checkout';

export default function ConfirmationLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <ConfirmationHeader />
      <main className="flex-1">
        <PageEntrance>{children}</PageEntrance>
      </main>
      <SiteFooter />
    </div>
  );
}
