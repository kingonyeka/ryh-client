'use client';

import { useEffect, useId } from 'react';

import { BellIcon } from '@/components/ui/icons';
import { useHeaderMenu } from '@/hooks/useHeaderMenu';
import { cn } from '@/lib/utils';

import { useNewNotificationToast } from '../hooks/useNewNotificationToast';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationPanel } from './NotificationPanel';

/** More than this shows as "9+". */
const MAX_BADGE = 9;

type NotificationBellProps = {
  /** Whether the page already shows what a notification's link leads to: then no toast. */
  isOnScreen?: (link: string) => boolean;
  className?: string;
};

/**
 * The portal header's bell: the unread count, and the list when pressed (opening it checks for
 * new ones). New ones also come up as a toast, whose "View" opens the list. Esc, a click outside or opening a notification closes it.
 */
export function NotificationBell({ isOnScreen, className }: NotificationBellProps) {
  const panelId = useId();
  const { isOpen, open, toggle, close, buttonRef, panelRef } = useHeaderMenu<HTMLDivElement>();
  const list = useNotifications();
  const unreadCount = list.data?.pages[0]?.unreadCount ?? 0;
  const items = list.data?.pages.flatMap((page) => page.notifications);
  const { refetch } = list;
  useNewNotificationToast({
    newest: list.data?.pages[0]?.notifications,
    isListOpen: isOpen,
    isOnScreen,
    onView: open,
  });

  useEffect(() => {
    if (!isOpen) return;
    panelRef.current?.focus();
    void refetch();
  }, [isOpen, panelRef, refetch]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        className={cn(
          'relative flex size-10 press items-center justify-center rounded-lg text-on-brand hover:bg-on-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:size-11 lg:border lg:border-on-brand/20 lg:bg-on-brand/5',
          className,
        )}
      >
        <BellIcon className="size-5" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-caption font-bold text-on-primary"
          >
            {unreadCount > MAX_BADGE ? `${MAX_BADGE}+` : unreadCount}
          </span>
        )}
      </button>
      {isOpen && (
        <NotificationPanel
          id={panelId}
          panelRef={panelRef}
          items={items}
          unreadCount={unreadCount}
          isLoading={list.isPending}
          hasFailed={list.isError && !list.data}
          hasMore={list.hasNextPage}
          isLoadingMore={list.isFetchingNextPage}
          onRetry={() => void refetch()}
          onShowMore={() => void list.fetchNextPage()}
          onClose={close}
        />
      )}
    </div>
  );
}
