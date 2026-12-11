import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { CheckoutHeader } from '@/features/checkout';

export default function CheckoutStepsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <CheckoutHeader />
      <main className="flex-1">
        <PageEntrance>{children}</PageEntrance>
      </main>
    </div>
  );
}
