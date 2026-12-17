'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getErrorCode } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY } from '@/lib/auth';

import { requestDeletionCode } from '../api';
import { DELETION_ERROR } from '../deletion-errors';

/** Emails the code. Already being deleted (asked in another tab): the page then shows the date. */
export function useRequestDeletionCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: requestDeletionCode,
    onError: async (error) => {
      if (getErrorCode(error) !== DELETION_ERROR.alreadyScheduled) return;
      await queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY });
    },
  });
}
