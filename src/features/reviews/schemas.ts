import { z } from 'zod';

// Rating a consultation (references/api-reference.md § Rating a consultation; shapes from the
// backend's review.service.ts).

/** GET /reviews/options: the tags to offer, and where a rating counts as poor. */
export const reviewOptionsSchema = z.object({
  /** 1–2 stars: "What could be better?" and the "Contact me" option. */
  poorRatingAtOrBelow: z.number(),
  tags: z.object({ good: z.array(z.string()), poor: z.array(z.string()) }),
  commentMaxLength: z.number().default(500),
});

export const reviewSchema = z.object({
  rating: z.number(),
  tags: z.array(z.string()),
  comment: z.string().nullable(),
  recommendScore: z.number().nullable(),
  share: z.boolean(),
  /** On the website: shared, and approved by the team. */
  approved: z.boolean(),
  contactMe: z.boolean(),
  updatedAt: z.string(),
});

/** GET /bookings/:id/review */
export const bookingReviewSchema = z.object({
  review: reviewSchema.nullable(),
  /** A confirmed visit that has taken place. */
  canReview: z.boolean(),
});

/** PUT /bookings/:id/review */
export const savedReviewSchema = z.object({ review: reviewSchema });

export type ReviewOptions = z.infer<typeof reviewOptionsSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type BookingReview = z.infer<typeof bookingReviewSchema>;
