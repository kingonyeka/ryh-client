import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { QuestionHeader, SiteFooter } from '@/features/checkout';

const PROGRAM_HREF = '/coaching';

export default function SafetyLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <QuestionHeader
        title="A few things about you · 12-Week Metabolic Reset"
        exit={{ label: 'Exit', href: PROGRAM_HREF }}
      />
      <main className="flex-1">
        <PageEntrance>{children}</PageEntrance>
      </main>
      <SiteFooter />
    </div>
  );
}
