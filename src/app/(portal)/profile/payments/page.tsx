import type { Metadata } from 'next';

import { BillingHistory } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Payments & receipts',
};

export default function PaymentsPage() {
  return <BillingHistory />;
}
