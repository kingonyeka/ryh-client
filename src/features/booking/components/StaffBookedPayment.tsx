'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { setGuestSession, useGuestSession } from '@/features/checkout';

import { PaymentNotReady } from './PaymentNotReady';
import { PaymentScreen } from './PaymentScreen';

/**
 * `/consultations/:id/pay`: a call the care team booked, from its "Pay for your call" email. A
 * guest's link carries `?token=`, kept as the booking token (sent as X-Booking-Token) and taken
 * out of the address bar; members are known by their session.
 */
export function StaffBookedPayment({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useSearchParams().get('token');
  const session = useGuestSession();
  // Ready once the link's token is stored (or there is none: a member).
  const isReady = session.isReady && (!token || session.bookingToken === token);

  useEffect(() => {
    if (!token) return;
    setGuestSession({ bookingToken: token });
    router.replace(pathname, { scroll: false });
  }, [token, pathname, router]);

  if (!isReady) return <PaymentNotReady reason="loading" />;
  return <PaymentScreen bookingId={bookingId} isStaffBooked />;
}
