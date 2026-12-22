'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { logReading, uploadResult } from '../api';

/** Health queries start with this; the visit's prep reads its progress from them too. */
export const HEALTH_QUERY_KEY = ['health'] as const;

function useRefreshHealth() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: HEALTH_QUERY_KEY });
}

/** POST /health/readings. The drawer keeps one key per opening, reused on a retry. */
export function useLogReading() {
  const refresh = useRefreshHealth();
  return useMutation({ mutationFn: logReading, onSuccess: refresh });
}

/** POST /health/documents */
export function useUploadResult() {
  const refresh = useRefreshHealth();
  return useMutation({ mutationFn: uploadResult, onSuccess: refresh });
}
