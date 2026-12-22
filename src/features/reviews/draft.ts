import type { ReviewBody } from './api';
import type { Review, ReviewOptions } from './schemas';

// The rating as it's filled in over RV·01 and RV·02, and what PUT /bookings/:id/review gets.

export const MAX_STARS = 5;
export const MAX_SCORE = 10;

/** The chip beside the stars (RV·01) and the summaries (RV·03, RV·05). */
export const RATING_WORDS: Record<number, string> = {
  1: 'Poor',
  2: 'Not great',
  3: 'Okay',
  4: 'Good',
  5: 'Excellent',
};

export type ReviewDraft = {
  /** 0 until a star is picked. */
  rating: number;
  tags: string[];
  comment: string;
  recommendScore: number | null;
  share: boolean;
  contactMe: boolean;
};

const WHOLE_STARS = /^[1-5]$/;

/** A saved review, else the stars tapped on Call ended (`?stars=4`), else nothing picked. */
export function draftFrom(
  review: Review | null,
  stars: string | null,
  options: ReviewOptions,
): ReviewDraft {
  if (review) {
    return {
      rating: review.rating,
      tags: review.tags,
      comment: review.comment ?? '',
      recommendScore: review.recommendScore,
      share: review.share,
      // A poor rating keeps its answer; a good one turned poor is asked afresh (ticked).
      contactMe: isPoor(review.rating, options) ? review.contactMe : true,
    };
  }
  return {
    rating: stars && WHOLE_STARS.test(stars) ? Number(stars) : 0,
    tags: [],
    comment: '',
    recommendScore: null,
    share: false,
    // Ticked by default for a poor rating (user, 2026-12-22).
    contactMe: true,
  };
}

export function isPoor(rating: number, options: ReviewOptions) {
  return rating > 0 && rating <= options.poorRatingAtOrBelow;
}

/** The tags offered for this rating: "What went well?" or "What could be better?". */
export function tagsFor(rating: number, options: ReviewOptions) {
  return isPoor(rating, options) ? options.tags.poor : options.tags.good;
}

/** What's saved: only the tags offered for the rating, and "Contact me" only when it's poor. */
export function reviewBody(draft: ReviewDraft, options: ReviewOptions): ReviewBody {
  const offered = tagsFor(draft.rating, options);
  const poor = isPoor(draft.rating, options);
  return {
    rating: draft.rating,
    tags: draft.tags.filter((tag) => offered.includes(tag)),
    comment: draft.comment.trim() || null,
    recommendScore: draft.recommendScore,
    // A poor rating skips RV·02, so it's never shared.
    share: poor ? false : draft.share,
    ...(poor && { contactMe: draft.contactMe }),
  };
}

/** "Jane T.", as the website would show a shared review (the backend's firstNameInitial). */
export function publicName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts.at(-1);
  if (!first) return 'A member';
  return parts.length > 1 && last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}
