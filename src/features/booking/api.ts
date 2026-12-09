import { api } from '@/lib/api-client';

import { consultationTypesSchema } from './schemas';

// Booking endpoints (references/api-reference.md → Booking a consultation). Guests send their
// X-Booking-Token on everything after the hold.

/** Fit and Strategy: names, length and the product that prices them. */
export async function getConsultationTypes() {
  return consultationTypesSchema.parse(await api<unknown>('/consultations/types')).types;
}
