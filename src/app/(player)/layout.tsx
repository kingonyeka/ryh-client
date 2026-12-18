import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';

/** The lesson player: its own header (in the page), no portal tabs, nothing else around it. */
export default function PlayerLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
    </div>
  );
}
