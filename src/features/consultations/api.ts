import { api } from '@/lib/api-client';

import {
  bookingListSchema,
  calendarFeedSchema,
  intakeSchema,
  visitPrepSchema,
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

/** "Before your visit": tasks with their progress, the agenda and a note; null prep if none. */
export async function getPrep(id: string) {
  return visitPrepSchema.parse(await api<unknown>(`${bookingPath(id)}/prep`));
}

/** Tick (or untick) a check-in or custom task; `409 prep_task_automatic` for the others. */
export async function tickPrepTask(id: string, taskId: string, done: boolean) {
  const path = `${bookingPath(id)}/prep/tasks/${encodeURIComponent(taskId)}`;
  return visitPrepSchema.parse(await api<unknown>(path, { method: 'POST', body: { done } }));
}

export async function saveIntake(id: string, body: IntakeAnswers) {
  return intakeSchema.parse(
    await api<unknown>(`${bookingPath(id)}/intake`, { method: 'PUT', body }),
  );
}

/**
 * A calendar subscription with every consultation. The API gives the same link every time, so a
 * calendar can't get the visits twice (`POST …/calendar-feed/reset` would make a new one).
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

/**
 * Moves a paid visit to a free time. `409 slot_taken` carries the next free times; also
 * `too_late_to_change`, `reschedule_limit`, `visit_started` and `same_time`.
 */
export async function rescheduleBooking(id: string, startsAt: string) {
  return memberBookingSchema.parse(
    await api<unknown>(`${bookingPath(id)}/reschedule`, { method: 'POST', body: { startsAt } }),
  );
}

/** Cancels it; what was paid is refunded in full. `409 too_late_to_change`, `visit_started`. */
export async function cancelBooking(id: string, reason?: string) {
  return memberBookingSchema.parse(
    await api<unknown>(`${bookingPath(id)}/cancel`, {
      method: 'POST',
      body: reason ? { reason } : {},
    }),
  );
}
