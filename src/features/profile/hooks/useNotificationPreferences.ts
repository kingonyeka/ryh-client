'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAccount } from '@/hooks/useAccount';

import {
  getNotificationPreferences,
  resetNotificationPreferences,
  updateNotificationPreferences,
} from '../api';
import type { NotificationPreferences } from '../schemas';

export const NOTIFICATION_PREFERENCES_QUERY_KEY = ['notification-preferences'] as const;

/** NT·02's data. Waits for the signed-in account, which the request needs. */
export function useNotificationPreferences() {
  const { data: account } = useAccount();
  return useQuery({
    queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY,
    queryFn: getNotificationPreferences,
    enabled: Boolean(account),
  });
}

// Every call returns the whole set of preferences; caching it updates the switches.
function useCachePreferences() {
  const queryClient = useQueryClient();
  return (preferences: NotificationPreferences) =>
    queryClient.setQueryData(NOTIFICATION_PREFERENCES_QUERY_KEY, preferences);
}

/** "Save preferences" (PUT of the changed rows). */
export function useSaveNotificationPreferences() {
  const cache = useCachePreferences();
  return useMutation({ mutationFn: updateNotificationPreferences, onSuccess: cache });
}

/** "Reset to default" (DELETE). */
export function useResetNotificationPreferences() {
  const cache = useCachePreferences();
  return useMutation({ mutationFn: resetNotificationPreferences, onSuccess: cache });
}

/** Undo on the toast: PUTs the values from before the last save or reset. */
export function useUndoNotificationPreferences() {
  const queryClient = useQueryClient();
  const cache = useCachePreferences();
  return useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: cache,
    // Nothing to show for a failed undo: reload so the switches show whatever is true.
    onError: () => queryClient.invalidateQueries({ queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY }),
  });
}
