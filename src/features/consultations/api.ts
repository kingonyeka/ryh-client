import { api } from '@/lib/api-client';

import { bookingListSchema } from './schemas';

// The signed-in member's consultations (api() sends their token).

export async function getBookings() {
  return bookingListSchema.parse(await api<unknown>('/bookings'));
}
