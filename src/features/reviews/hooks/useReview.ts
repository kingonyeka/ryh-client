'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { BOOKINGS_QUERY_KEY } from '@/features/consultations';

import {
  deleteBookingReview,
  getBookingReview,
  getReviewOptions,
  saveBookingReview,
  type ReviewBody,
} from '../api';
import type { BookingReview } from '../schemas';

const REVIEWS_QUERY_KEY = ['reviews'] as const;
const reviewKey = (bookingId: string) => [...REVIEWS_QUERY_KEY, 'booking', bookingId] as const;

/** The tags to offer; the same for everyone, so it's kept for the session. */
export function useReviewOptions(isEnabled = true) {
  return useQuery({
    queryKey: [...REVIEWS_QUERY_KEY, 'options'],
    queryFn: getReviewOptions,
    enabled: isEnabled,
    staleTime: Infinity,
  });
}

/** GET /bookings/:id/review: their rating, and whether the visit can be rated yet. */
export function useBookingReview(bookingId: string, isEnabled = true) {
  return useQuery({
    queryKey: reviewKey(bookingId),
    queryFn: () => getBookingReview(bookingId),
    enabled: isEnabled,
  });
}

/** Saving or removing changes this review, and the bookings list's (Home's card reads that). */
function useReviewChanged(bookingId: string) {
  const queryClient = useQueryClient();
  return (review: BookingReview['review']) => {
    queryClient.setQueryData<BookingReview>(reviewKey(bookingId), (before) =>
      before ? { ...before, review } : before,
    );
    return queryClient.invalidateQueries({ queryKey: BOOKINGS_QUERY_KEY });
  };
}

export function useSaveReview(bookingId: string) {
  const changed = useReviewChanged(bookingId);
  return useMutation({
    mutationFn: (body: ReviewBody) => saveBookingReview(bookingId, body),
    onSuccess: (review) => changed(review),
  });
}

export function useDeleteReview(bookingId: string) {
  const changed = useReviewChanged(bookingId);
  return useMutation({
    mutationFn: () => deleteBookingReview(bookingId),
    onSuccess: () => changed(null),
  });
}
