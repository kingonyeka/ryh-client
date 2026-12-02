import type { Metadata } from 'next';

import { SectionComingSoon } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Payments & receipts',
};

// Placeholder until its slice in references/profile/plan.md is built.
export default function PaymentsPage() {
  return <SectionComingSoon title="Billing history" />;
}
