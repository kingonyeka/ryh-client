import { guestHeaders } from '@/features/checkout';
import { api } from '@/lib/api-client';

import {
  availabilitySchema,
  bookingSchema,
  consultationTypesSchema,
  heldBookingSchema,
  type VisitType,
} from './schemas';

// Booking endpoints (references/api-reference.md → Booking a consultation). Guests send their
// X-Booking-Token on everything after the hold.

const DAYS_SHOWN = 7;

function bookingPath(id: string) {
  return `/bookings/${encodeURIComponent(id)}`;
}

/** Fit and Strategy: names, length and the product that prices them. */
export async function getConsultationTypes() {
  return consultationTypesSchema.parse(await api<unknown>('/consultations/types', { auth: false }))
    .types;
}

/** A week of times from `from` (YYYY-MM-DD), labelled in `timeZone`. */
export async function getAvailability(visitType: VisitType, from: string, timeZone: string) {
  const query = new URLSearchParams({ visitType, from, days: String(DAYS_SHOWN), timeZone });
  return availabilitySchema.parse(
    await api<unknown>(`/consultations/availability?${query}`, { auth: false }),
  );
}

export type HoldRequest = {
  visitType: VisitType;
  startsAt: string;
  /** IANA zone for the labels; left out when unknown (the API then uses New York). */
  timeZone?: string;
  /** The assessment this booking follows, so Dr. Dieter reads it first. */
  assessmentId?: string;
};

/** Holds a time for 10 minutes. `409 slot_taken` carries the next free times. */
export async function holdBooking(request: HoldRequest) {
  return heldBookingSchema.parse(
    await api<unknown>('/bookings', {
      method: 'POST',
      body: request,
      headers: guestHeaders('assessmentToken'),
    }),
  );
}

/** "Change": moves the held booking to another time, held again for 10 minutes. */
export async function changeBookingTime(id: string, startsAt: string) {
  return bookingSchema.parse(
    await api<unknown>(bookingPath(id), {
      method: 'PATCH',
      body: { startsAt },
      headers: guestHeaders('bookingToken'),
    }),
  );
}

export async function getBooking(id: string) {
  return bookingSchema.parse(
    await api<unknown>(bookingPath(id), { headers: guestHeaders('bookingToken') }),
  );
}

/** Back: lets the held time go. */
export async function releaseHold(id: string) {
  await api<void>(`${bookingPath(id)}/hold`, {
    method: 'DELETE',
    headers: guestHeaders('bookingToken'),
  });
}

export type BookingDetails = { fullName: string; email: string; phone: string; timeZone?: string };

/** "Your details": name, email and mobile. Returns the booking, ready for checkout. */
export async function saveBookingDetails(id: string, details: BookingDetails) {
  return bookingSchema.parse(
    await api<unknown>(`${bookingPath(id)}/details`, {
      method: 'PUT',
      body: details,
      headers: guestHeaders('bookingToken'),
    }),
  );
}
