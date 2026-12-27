import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { ConfirmationHeader, SiteFooter } from '@/features/checkout';

/** BC·05–09: paying for a course, in the checkout frame (logo, Help and the slim footer). */
export default function CourseCheckoutLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <ConfirmationHeader />
      <main className="flex flex-1 flex-col">
        <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
      </main>
      <SiteFooter />
    </div>
  );
}
