'use client';

import type { Ref } from 'react';

import { Button } from '@/components/ui/Button';
import { BellIcon, CloseIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { useMarkAllNotificationsRead, useMarkNotificationRead } from '../hooks/useNotifications';
import type { AppNotification } from '../schemas';
import { NotificationItem } from './NotificationItem';

const SKELETON_ROWS = 3;

/** "Today" (in the member's zone) and "Earlier", newest first as the API sends them. */
function groupByDay(items: readonly AppNotification[], now: Date) {
  const today = now.toDateString();
  const isToday = (item: AppNotification) => new Date(item.createdAt).toDateString() === today;
  return [
    { label: 'Today', isToday: true, items: items.filter(isToday) },
    { label: 'Earlier', isToday: false, items: items.filter((item) => !isToday(item)) },
  ].filter(({ items: group }) => group.length > 0);
}

type NotificationPanelProps = {
  id: string;
  panelRef: Ref<HTMLDivElement>;
  items: readonly AppNotification[] | undefined;
  unreadCount: number;
  isLoading: boolean;
  hasFailed: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onRetry: () => void;
  onShowMore: () => void;
  onClose: () => void;
};

/**
 * Not designed: the bell's list. A panel under the bell on laptops; on phones the screen down to
 * the tab bar (which stays usable; the header it sits in is layered under the bar), with its own
 * close button. Shimmer while loading, then the list, "all caught up" or a retry.
 */
export function NotificationPanel({
  id,
  panelRef,
  items,
  unreadCount,
  isLoading,
  hasFailed,
  hasMore,
  isLoadingMore,
  onRetry,
  onShowMore,
  onClose,
}: NotificationPanelProps) {
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const headingId = `${id}-title`;

  // Following its link opens another page, which closes the panel by itself.
  function open(item: AppNotification) {
    if (!item.readAt) markRead.mutate(item.id);
  }

  function renderBody() {
    if (isLoading) {
      return (
        <SkeletonGroup label="Loading your notifications" className="flex flex-col">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div key={index} className="flex gap-3 px-5 py-4">
              <Skeleton className="mt-1 size-2 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-3/4 rounded-sm" />
                <Skeleton className="mt-2 h-3 w-full rounded-sm" />
                <Skeleton className="mt-2 h-3 w-16 rounded-sm" />
              </div>
            </div>
          ))}
        </SkeletonGroup>
      );
    }
    if (hasFailed) {
      return (
        <div className="px-5 py-8 text-center">
          <p className="text-body-sm font-bold text-heading">
            We couldn&apos;t load your notifications
          </p>
          <p className="mt-1 text-caption text-muted">Please check your connection.</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
            Try again
          </Button>
        </div>
      );
    }
    if (!items || items.length === 0) {
      return (
        <div className="flex flex-col items-center px-5 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent-subtle text-accent">
            <BellIcon className="size-6" />
          </span>
          <p className="mt-4 text-body-sm font-bold text-heading">You&apos;re all caught up</p>
          <p className="mt-1 max-w-64 text-caption text-muted">
            We&apos;ll let you know here when there&apos;s news about your visits, reports and
            program.
          </p>
        </div>
      );
    }
    return groupByDay(items, new Date()).map((group) => (
      <section key={group.label} aria-label={group.label}>
        <h3 className="px-5 pt-4 pb-1 text-eyebrow text-muted uppercase">{group.label}</h3>
        <ul className="divide-y divide-border">
          {group.items.map((item) => (
            <NotificationItem
              key={item.id}
              notification={item}
              isToday={group.isToday}
              onOpen={() => open(item)}
            />
          ))}
        </ul>
      </section>
    ));
  }

  return (
    <div
      ref={panelRef}
      id={id}
      role="region"
      aria-labelledby={headingId}
      tabIndex={-1}
      className="fixed inset-x-0 top-0 bottom-24 z-50 flex flex-col bg-background outline-none lg:absolute lg:inset-auto lg:top-full lg:right-0 lg:mt-2 lg:max-h-144 lg:w-96 lg:overflow-hidden lg:rounded-lg lg:shadow-overlay"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h2 id={headingId} className="text-title font-bold text-heading">
          Notifications
        </h2>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAll.mutate()}
              disabled={markAll.isPending}
              className="press rounded-sm px-2 py-1 text-caption font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed"
            >
              Mark all read
            </button>
          )}
          <button
            type="button"
            aria-label="Close notifications"
            onClick={onClose}
            className="flex size-10 press items-center justify-center rounded-md text-muted hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-focus lg:hidden"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {renderBody()}
        {hasMore && !isLoading && !hasFailed && (
          <div className="border-t border-border px-5 py-3 text-center">
            <Button
              variant="tertiary"
              size="sm"
              isLoading={isLoadingMore}
              loadingLabel="Loading…"
              onClick={onShowMore}
            >
              Show earlier
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
