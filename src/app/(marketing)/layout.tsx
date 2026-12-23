import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { ChelseaWidget } from '@/features/chelsea';
import { loadSocialLinks, MarketingFooter, MarketingHeader } from '@/features/landing';
import { AnnouncementBar } from '@/features/platform';

// The admin app's content (FAQs, testimonials, pages, contact details) is read on the server and
// the public pages rebuilt at most every 5 minutes. Same as CONTENT_REVALIDATE_SECONDS.
export const revalidate = 300;

export default async function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  const socials = await loadSocialLinks();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <AnnouncementBar />
      <MarketingHeader />
      <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
      <MarketingFooter socials={socials} />
      <ChelseaWidget audience="visitor" />
    </div>
  );
}
