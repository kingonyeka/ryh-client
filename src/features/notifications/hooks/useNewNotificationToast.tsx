'use client';

import { useEffect, useRef } from 'react';

import { BellIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';

import type { AppNotification } from '../schemas';

type UseNewNotificationToastOptions = {
  /** The newest page; undefined until it has loaded. */
  newest: readonly AppNotification[] | undefined;
  /** The list is open, so they can already see what's new. */
  isListOpen: boolean;
  /** The page already shows what this link leads to, such as the conversation they're reading. */
  isOnScreen?: (link: string) => boolean;
  onView: () => void;
};

/**
 * "1 new notification" when one arrives while they're here. Those already there when the page
 * loaded only count on the bell, so a refresh doesn't announce them again.
 */
export function useNewNotificationToast({
  newest,
  isListOpen,
  isOnScreen,
  onView,
}: UseNewNotificationToastOptions) {
  const { show } = useToast();
  const knownIds = useRef<Set<string>>(undefined);

  useEffect(() => {
    if (!newest) return;
    const known = knownIds.current;
    knownIds.current = new Set([...(known ?? []), ...newest.map(({ id }) => id)]);
    if (!known || isListOpen) return;

    const arrived = newest.filter(
      ({ id, readAt, link }) => !readAt && !known.has(id) && !(link && isOnScreen?.(link)),
    );
    const [latest] = arrived;
    if (!latest) return;
    show({
      title: arrived.length === 1 ? '1 new notification' : `${arrived.length} new notifications`,
      description: latest.title,
      icon: <BellIcon className="size-4" />,
      action: { label: 'View', onClick: onView },
    });
  }, [newest, isListOpen, isOnScreen, onView, show]);
}
