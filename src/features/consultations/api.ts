import { api } from '@/lib/api-client';

import {
  bookingListSchema,
  calendarFeedSchema,
  intakeSchema,
  memberBookingSchema,
} from './schemas';

// The signed-in member's consultations (api() sends their token).

const bookingPath = (id: string) => `/bookings/${encodeURIComponent(id)}`;

export async function getBookings() {
  return bookingListSchema.parse(await api<unknown>('/bookings'));
}

export async function getMemberBooking(id: string) {
  return memberBookingSchema.parse(await api<unknown>(bookingPath(id)));
}

/** "Before your visit": Dr. Dieter's questions and the answers so far. */
export async function getIntake(id: string) {
  return intakeSchema.parse(await api<unknown>(`${bookingPath(id)}/intake`));
}

export type IntakeAnswers = {
  /** Only what changed; an empty value removes an answer. */
  answers: { questionId: string; value: string }[];
  /** Also checks the required questions, and marks them sent. */
  submit?: boolean;
};

export async function saveIntake(id: string, body: IntakeAnswers) {
  return intakeSchema.parse(
    await api<unknown>(`${bookingPath(id)}/intake`, { method: 'PUT', body }),
  );
}

/**
 * A calendar subscription with every consultation. Each call makes a new link and stops the old
 * one, so only ever call it when the member asks.
 */
export async function createVisitsFeed() {
  const { url, webcalUrl } = calendarFeedSchema.parse(
    await api<unknown>('/bookings/calendar-feed', { method: 'POST' }),
  );
  return {
    webcalUrl,
    // The same addresses the coaching API gives for its own feed.
    googleUrl: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`,
    outlookUrl: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(url)}&name=${encodeURIComponent('Reclaim consultations')}`,
  };
}
