'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveBookingDetails, type BookingDetails } from '../api';
import { bookingQueryKey } from './useBookingData';

/** PUT the booking's details. The saved booking (with its `checkout`) replaces the cached one. */
export function useSaveDetails(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (details: BookingDetails) => saveBookingDetails(bookingId, details),
    onSuccess: (booking) => queryClient.setQueryData(bookingQueryKey(booking.id), booking),
  });
}
