'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api';
import type { NotificationPage } from '../schemas';

// The member's own list: logging out forgets it (forgetMemberData drops every key not listed as
// public).
export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const;

/** How often to look for new ones while the tab is on screen (the API can't push them yet). */
export const NOTIFICATIONS_POLL_MS = 30_000;

type Pages = InfiniteData<NotificationPage, string | undefined>;

/** The bell's list, a page at a time, and the unread count from the newest page. Members only. */
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: ({ pageParam }) => getNotifications(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextBefore ?? undefined,
    refetchInterval: NOTIFICATIONS_POLL_MS,
    // Coming back to the tab looks at once, however fresh the list is.
    refetchOnWindowFocus: 'always',
  });
}

/** Marks some (or all) notifications read in the cached pages, and sets the unread count. */
function markInCache(pages: Pages | undefined, isMarked: (id: string) => boolean, unread: number) {
  if (!pages) return pages;
  const readAt = new Date().toISOString();
  return {
    ...pages,
    pages: pages.pages.map((page) => ({
      ...page,
      unreadCount: unread,
      notifications: page.notifications.map((item) =>
        !item.readAt && isMarked(item.id) ? { ...item, readAt } : item,
      ),
    })),
  };
}

function useUpdateNotifications() {
  const queryClient = useQueryClient();
  return {
    update: (isMarked: (id: string) => boolean, unread: number) =>
      queryClient.setQueryData<Pages>(NOTIFICATIONS_QUERY_KEY, (pages) =>
        markInCache(pages, isMarked, unread),
      ),
    current: () => queryClient.getQueryData<Pages>(NOTIFICATIONS_QUERY_KEY),
    /** A check already on its way would bring back the old count. */
    stopChecking: () => void queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
    refresh: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  };
}

/** Opening one marks it read at once; the API's count follows. */
export function useMarkNotificationRead() {
  const cache = useUpdateNotifications();
  return useMutation({
    mutationFn: markNotificationRead,
    onMutate: (id: string) => {
      cache.stopChecking();
      const pages = cache.current();
      const item = pages?.pages.flatMap((page) => page.notifications).find((n) => n.id === id);
      const unread = pages?.pages[0]?.unreadCount ?? 0;
      if (item && !item.readAt) cache.update((other) => other === id, Math.max(0, unread - 1));
    },
    onSuccess: ({ unreadCount }, id) => cache.update((other) => other === id, unreadCount),
    // Not saved: show what the API has.
    onError: () => void cache.refresh(),
  });
}

/** "Mark all read". */
export function useMarkAllNotificationsRead() {
  const cache = useUpdateNotifications();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: () => cache.stopChecking(),
    onSuccess: ({ unreadCount }) => cache.update(() => true, unreadCount),
  });
}
