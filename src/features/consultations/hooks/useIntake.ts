'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getIntake, saveIntake, type IntakeAnswers } from '../api';

const intakeQueryKey = (bookingId: string) => ['intake', bookingId] as const;

export function useIntake(bookingId: string) {
  return useQuery({ queryKey: intakeQueryKey(bookingId), queryFn: () => getIntake(bookingId) });
}

/** Saves what changed. In order, so a slow earlier answer can't land after a newer one. */
export function useSaveIntake(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answers: IntakeAnswers) => saveIntake(bookingId, answers),
    scope: { id: `intake-${bookingId}` },
    onSuccess: (intake) => queryClient.setQueryData(intakeQueryKey(bookingId), intake),
  });
}
