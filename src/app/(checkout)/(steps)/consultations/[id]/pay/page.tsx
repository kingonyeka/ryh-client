import type { Metadata } from 'next';
import { Suspense } from 'react';

import { StaffBookedPayment } from '@/features/booking';

export const metadata: Metadata = { title: 'Pay for your consultation' };

export default async function StaffBookedPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    // A guest's link has ?token=, read in the browser.
    <Suspense>
      <StaffBookedPayment bookingId={id} />
    </Suspense>
  );
}
