import type { Metadata } from 'next';

import { UnfinishedPayments } from '@/features/booking';
import { BillingHistory, PaymentsDue } from '@/features/profile';

export const metadata: Metadata = {
  title: 'Payments & receipts',
};

export default function PaymentsPage() {
  return (
    <>
      <UnfinishedPayments className="mb-6" />
      <PaymentsDue />
      <BillingHistory />
    </>
  );
}
