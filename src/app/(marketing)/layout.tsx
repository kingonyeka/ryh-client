import type { ReactNode } from 'react';

import { MarketingFooter, MarketingHeader, ScrollReveal } from '@/features/landing';

/**
 * Every marketing page's `data-reveal` blocks fade up as they scroll in (user: on every page).
 * ScrollReveal stays mounted across navigations and picks up each new page's blocks as they
 * arrive (a template would also re-show the page loader on every navigation).
 */
export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <MarketingHeader />
      <ScrollReveal className="flex flex-1 flex-col">{children}</ScrollReveal>
      <MarketingFooter />
    </div>
  );
}
