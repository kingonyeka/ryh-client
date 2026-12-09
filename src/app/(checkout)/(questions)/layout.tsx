import type { ReactNode } from 'react';

import { AssessmentHeader, SiteFooter } from '@/features/checkout';

export default function QuestionsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <AssessmentHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
