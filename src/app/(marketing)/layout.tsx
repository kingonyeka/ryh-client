import type { ReactNode } from 'react';

import { MarketingHeader } from '@/features/landing';

export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <MarketingHeader />
      {children}
    </div>
  );
}
