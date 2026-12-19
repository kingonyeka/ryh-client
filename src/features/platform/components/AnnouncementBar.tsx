'use client';

import Link from 'next/link';

import { AlertTriangleIcon, CloseIcon, InfoIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { safeLink, visibleAnnouncements } from '../announcements';
import { useDismissedAnnouncements } from '../dismissed-announcements';
import { usePlatformStatus } from '../hooks/usePlatformStatus';
import type { Announcement, AnnouncementLevel } from '../schemas';

// Not designed: the Alert component's tones, as a full-width band above the header.
const LEVEL_STYLES: Record<
  AnnouncementLevel,
  { box: string; icon: string; Icon: typeof InfoIcon; label: string }
> = {
  critical: {
    box: 'bg-error-subtle',
    icon: 'text-error-strong',
    Icon: AlertTriangleIcon,
    label: 'Important',
  },
  warning: {
    box: 'bg-warning-subtle',
    icon: 'text-warning-strong',
    Icon: AlertTriangleIcon,
    label: 'Please note',
  },
  info: { box: 'bg-info-subtle', icon: 'text-info-strong', Icon: InfoIcon, label: 'News' },
};

const LINK_CLASS =
  'rounded-sm font-bold whitespace-nowrap text-heading underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function AnnouncementLink({ announcement }: { announcement: Announcement }) {
  const link = safeLink(announcement.linkUrl);
  if (!link) return null;
  const label = announcement.linkLabel ?? 'Find out more';
  if (!link.isExternal) {
    return (
      <Link href={link.href} className={LINK_CLASS}>
        {label}
      </Link>
    );
  }
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function AnnouncementRow({
  announcement,
  onDismiss,
}: {
  announcement: Announcement;
  onDismiss: () => void;
}) {
  const { box, icon, Icon, label } = LEVEL_STYLES[announcement.level];

  return (
    <li className={box}>
      <div className="mx-auto flex w-full max-w-360 items-start gap-3 px-6 py-3 md:px-10 lg:px-12 3xl:max-w-400">
        <Icon className={cn('mt-0.5 size-5 shrink-0', icon)} />
        <p className="min-w-0 flex-1 text-body-sm text-foreground">
          <span className="sr-only">{label}: </span>
          <span className="font-bold">{announcement.title}</span>
          {announcement.message && <> {announcement.message}</>}{' '}
          <AnnouncementLink announcement={announcement} />
        </p>
        {announcement.dismissible && (
          <button
            type="button"
            aria-label={`Dismiss: ${announcement.title}`}
            onClick={onDismiss}
            className="-my-1 flex size-8 shrink-0 press items-center justify-center rounded-md text-heading hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-focus"
          >
            <CloseIcon className="size-4" />
          </button>
        )}
      </div>
    </li>
  );
}

/**
 * The admin app's announcements (GET /platform/status), above the header. Nothing shows while
 * the status loads or when it can't be loaded: the site never waits for it.
 */
export function AnnouncementBar({ className }: { className?: string }) {
  const { data } = usePlatformStatus();
  const { dismissed, dismiss } = useDismissedAnnouncements();
  const shown = visibleAnnouncements(data?.announcements ?? [], dismissed);
  if (shown.length === 0) return null;

  return (
    <section aria-label="Announcements" className={cn('print:hidden', className)}>
      <ul>
        {shown.map((announcement) => (
          <AnnouncementRow
            key={announcement.id}
            announcement={announcement}
            onDismiss={() => dismiss(announcement.id)}
          />
        ))}
      </ul>
    </section>
  );
}
