import type { Metadata } from 'next';

import { BillingHistory, PaymentsDue } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Payments & receipts',
};

export default function PaymentsPage() {
  return (
    <>
      <PaymentsDue />
      <BillingHistory />
    </>
  );
}
