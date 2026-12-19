import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { MarketingFooter, MarketingHeader } from '@/features/landing';
import { AnnouncementBar } from '@/features/platform';

export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <AnnouncementBar />
      <MarketingHeader />
      <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
      <MarketingFooter />
    </div>
  );
}
