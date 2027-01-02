import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { ChelseaWidget } from '@/features/chelsea';
import { LiveMessagesProvider } from '@/features/messages';
import { AnnouncementBar } from '@/features/platform';
import { TourProvider } from '@/features/tour';

import { IS_LEARN_LIVE } from '../constants';
import { PortalHeader } from './PortalHeader';
import { PortalTabs } from './PortalTabs';

/**
 * Frame for signed-in pages: header on top, the page, and below 1200px the bottom tab bar
 * (the page gets room at the bottom so the bar never covers it).
 */
export function PortalShell({ children }: { children: ReactNode }) {
  return (
    <TourProvider isLearnLive={IS_LEARN_LIVE}>
      <LiveMessagesProvider>
        <div className="flex min-h-screen flex-col bg-surface pb-24 lg:pb-0">
          <AnnouncementBar />
          <PortalHeader />
          <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
          <PortalTabs variant="bottom" />
          <ChelseaWidget audience="member" />
        </div>
      </LiveMessagesProvider>
    </TourProvider>
  );
}
