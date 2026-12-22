// Test-only ratings shaped like the backend's review.service.ts. No real patient data.
import type { BookingReview, Review, ReviewOptions } from './schemas';

/** GET /reviews/options, as the API sends it. */
export const REVIEW_OPTIONS: ReviewOptions = {
  poorRatingAtOrBelow: 2,
  tags: {
    good: [
      'listened',
      'clear_explanations',
      'practical_plan',
      'on_time',
      'easy_video',
      'felt_cared_for',
    ],
    poor: [
      'felt_rushed',
      'unclear_next_steps',
      'started_late',
      'video_problems',
      'not_what_i_expected',
    ],
  },
  commentMaxLength: 500,
};

export function makeReview(overrides: Partial<Review> = {}): Review {
  return {
    rating: 5,
    tags: ['listened', 'practical_plan'],
    comment: 'Clear and kind.',
    recommendScore: 9,
    share: true,
    approved: false,
    contactMe: false,
    updatedAt: '2026-12-20T10:00:00.000Z',
    ...overrides,
  };
}

export function makeBookingReview(overrides: Partial<BookingReview> = {}): BookingReview {
  return { review: null, canReview: true, ...overrides };
}
