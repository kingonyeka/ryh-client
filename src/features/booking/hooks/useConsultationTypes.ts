'use client';

import { useQuery } from '@tanstack/react-query';

import { getConsultationTypes } from '../api';
import type { ConsultationCatalogue } from '../schemas';

const TYPES_STALE_MS = 5 * 60 * 1000;

export const CONSULTATION_TYPES_QUERY_KEY = ['consultation-types'] as const;

const typesOf = (catalogue: ConsultationCatalogue) => catalogue.types;
const isOpen = (catalogue: ConsultationCatalogue) => catalogue.acceptingBookings !== false;

export function useConsultationTypes() {
  return useQuery({
    queryKey: CONSULTATION_TYPES_QUERY_KEY,
    queryFn: getConsultationTypes,
    staleTime: TYPES_STALE_MS,
    select: typesOf,
  });
}

/** Whether Dr. Dieter is taking new bookings (BK·03 when not); from the same answer. */
export function useBookingsOpen() {
  return useQuery({
    queryKey: CONSULTATION_TYPES_QUERY_KEY,
    queryFn: getConsultationTypes,
    staleTime: TYPES_STALE_MS,
    select: isOpen,
  });
}
