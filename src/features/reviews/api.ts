import { api } from '@/lib/api-client';

import { bookingReviewSchema, reviewOptionsSchema, savedReviewSchema } from './schemas';

// The signed-in member's rating of one of their consultations (api() sends their token).

const reviewPath = (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}/review`;

export async function getReviewOptions() {
  return reviewOptionsSchema.parse(await api<unknown>('/reviews/options'));
}

export async function getBookingReview(bookingId: string) {
  return bookingReviewSchema.parse(await api<unknown>(reviewPath(bookingId)));
}

export type ReviewBody = {
  /** 1–5 */
  rating: number;
  tags: string[];
  comment: string | null;
  /** 0–10, or null if not answered. */
  recommendScore: number | null;
  share: boolean;
  /** Only with a poor rating: the care team gets in touch. */
  contactMe?: boolean;
};

/**
 * Save the rating; saving again edits it (a PUT, so a retry is safe). `409 review_not_open`
 * before the visit has taken place.
 */
export async function saveBookingReview(bookingId: string, body: ReviewBody) {
  const { review } = savedReviewSchema.parse(
    await api<unknown>(reviewPath(bookingId), { method: 'PUT', body }),
  );
  return review;
}

/** "Remove my review": gone, and off the website. */
export async function deleteBookingReview(bookingId: string) {
  await api<unknown>(reviewPath(bookingId), { method: 'DELETE' });
}
