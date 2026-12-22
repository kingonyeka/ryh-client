import Link from 'next/link';

import { formatDay, formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

import type { AppNotification } from '../schemas';

const ROW_CLASSES =
  'flex w-full gap-3 px-5 py-4 text-left hover:bg-action-hover focus-visible:bg-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

/** Only our own pages: the link comes from the API, and an address elsewhere isn't followed. */
const isOwnPage = (link: string | null | undefined): link is string =>
  Boolean(link?.startsWith('/') && !link.startsWith('//'));

type NotificationItemProps = {
  notification: AppNotification;
  /** "Today" rows show the time; older ones the day. */
  isToday: boolean;
  onOpen: () => void;
};

/** One row of the bell's list: unread ones are bold with an orange dot. */
export function NotificationItem({ notification, isToday, onOpen }: NotificationItemProps) {
  const { title, body, link, readAt, createdAt } = notification;
  const isUnread = !readAt;
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'mt-2 size-2 shrink-0 rounded-full',
          isUnread ? 'bg-primary' : 'bg-transparent',
        )}
      />
      <span className="min-w-0 flex-1">
        {isUnread && <span className="sr-only">Unread: </span>}
        <span className={cn('block text-body-sm text-heading', isUnread && 'font-bold')}>
          {title}
        </span>
        {body && <span className="mt-1 block text-caption text-muted">{body}</span>}
        <span className="mt-1 block text-caption text-muted">
          {isToday ? formatTime(createdAt) : formatDay(createdAt)}
        </span>
      </span>
    </>
  );

  return (
    <li>
      {isOwnPage(link) ? (
        <Link href={link} onClick={onOpen} className={ROW_CLASSES}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={onOpen} className={ROW_CLASSES}>
          {content}
        </button>
      )}
    </li>
  );
}
