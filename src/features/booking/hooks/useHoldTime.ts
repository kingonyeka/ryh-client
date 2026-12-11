'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getGuestSession, setGuestSession } from '@/features/checkout';
import { ApiError, getErrorCode } from '@/lib/api-client';

import { changeBookingTime, holdBooking } from '../api';
import { nextAvailableSchema, type Booking, type SuggestedTime, type VisitType } from '../schemas';

import { bookingQueryKey } from './useBookingData';

export const SLOT_TAKEN = 'slot_taken';
// A booking that can't be moved any more (paid, expired or gone): hold a new one instead.
const NOT_MOVABLE = new Set(['booking_not_held', 'booking_not_found']);

/** The next free times sent with `409 slot_taken`. */
export function suggestionsFrom(error: unknown): SuggestedTime[] {
  if (getErrorCode(error) !== SLOT_TAKEN || !(error instanceof ApiError)) return [];
  return nextAvailableSchema.safeParse(error.problem.nextAvailable).data ?? [];
}

type HoldTimeOptions = {
  visitType: VisitType;
  timeZone: string | undefined;
  /** The booking this page already holds, moved with PATCH instead of a new hold. */
  bookingId: string | undefined;
  onHeld: (booking: Booking) => void;
};

/** Holds a time for 10 minutes, or moves the current hold to it. */
export function useHoldTime({ visitType, timeZone, bookingId, onHeld }: HoldTimeOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (startsAt: string): Promise<Booking> => {
      if (bookingId) {
        try {
          return await changeBookingTime(bookingId, startsAt);
        } catch (error) {
          if (!NOT_MOVABLE.has(getErrorCode(error) ?? '')) throw error;
        }
      }
      const { assessmentId } = getGuestSession();
      const { booking, guestToken } = await holdBooking({
        visitType,
        startsAt,
        // Unknown zone: left out, and the API uses New York.
        ...(timeZone && { timeZone }),
        ...(assessmentId && { assessmentId }),
      });
      // Guests only; members are known by their access token.
      if (guestToken) setGuestSession({ bookingToken: guestToken });
      return booking;
    },
    onSuccess: (booking) => {
      queryClient.setQueryData(bookingQueryKey(booking.id), booking);
      onHeld(booking);
    },
  });
}
