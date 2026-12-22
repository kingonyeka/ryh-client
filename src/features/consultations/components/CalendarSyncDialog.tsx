'use client';

import { useQuery } from '@tanstack/react-query';
import { useId, useState, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button, type ButtonVariant } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Dialog } from '@/components/ui/Dialog';
import { CalendarIcon, CloseIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import { getCalendarLinks, useCoachingMe } from '@/features/enrollment';
import { useAccount } from '@/hooks/useAccount';

import { createVisitsFeed } from '../api';

/** The calendars the API gives: every consultation, or every class and deadline of the program. */
export type CalendarFeed = 'consultations' | 'program';

const FEEDS = {
  consultations: {
    title: 'Your consultations',
    detail: 'Every call with Dr. Dieter. Moved and cancelled calls update by themselves.',
    load: createVisitsFeed,
  },
  program: {
    title: 'Your program',
    detail: 'Live classes, assignments and quizzes. Moved classes update by themselves.',
    load: getCalendarLinks,
  },
} as const;

/**
 * One calendar and its Google link. The API gives the same link every time (it can't be added
 * twice), so it's asked for as soon as the dialog opens.
 */
function FeedSection({ feed }: { feed: CalendarFeed }) {
  const { title, detail, load } = FEEDS[feed];
  const link = useQuery({ queryKey: ['calendar-feed', feed], queryFn: () => load() });

  return (
    <section aria-label={title} className="rounded-lg border border-border p-5">
      <h3 className="text-body-lg font-semibold text-heading">{title}</h3>
      <p className="mt-1 text-body-sm text-muted">{detail}</p>
      {link.isError && (
        <Alert tone="error" title="We couldn't make your calendar link" className="mt-4">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="sm"
            className="mt-3 flex"
            isLoading={link.isFetching}
            loadingLabel="Trying again…"
            onClick={() => void link.refetch()}
          >
            Try again
          </Button>
        </Alert>
      )}
      {link.isPending && <Skeleton className="mt-4 h-10 w-56" />}
      {link.data && (
        <ButtonLink
          href={link.data.googleUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          className="mt-4"
        >
          <CalendarIcon className="size-4" />
          Add to Google Calendar
          <span className="sr-only"> ({title.toLowerCase()}, opens in a new tab)</span>
        </ButtonLink>
      )}
    </section>
  );
}

/** Consultations always; the program's classes too once they've joined one. */
function useMemberFeeds(first: CalendarFeed | undefined) {
  const isMember = Boolean(useAccount().data);
  const me = useCoachingMe({ isEnabled: isMember });
  const hasProgram = Boolean(me.data?.currentEnrolmentId);
  const feeds: CalendarFeed[] = hasProgram ? ['consultations', 'program'] : ['consultations'];
  // The page's own calendar first: the program's on Coaching, the consultations elsewhere.
  return first === 'program' && hasProgram ? feeds.reverse() : feeds;
}

type CalendarSyncDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Which calendar to list first (the page's own). */
  first?: CalendarFeed;
};

/**
 * Not designed: "Sync calendar", one place for everything (newest fixes: Google only). The app
 * can't tell yet whether a calendar was added, so there's no "added" state (backend request).
 */
export function CalendarSyncDialog({ isOpen, onClose, first }: CalendarSyncDialogProps) {
  const titleId = useId();
  const feeds = useMemberFeeds(first);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-6 text-left md:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-h3 text-heading">
            Sync your calendar
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border-field text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        {isOpen && feeds.map((feed) => <FeedSection key={feed} feed={feed} />)}
        <p className="text-caption text-muted">
          Already added? You don&apos;t need to add it again: it keeps itself up to date. Keep the
          link to yourself: anyone who has it can see these dates.
        </p>
      </div>
    </Dialog>
  );
}

type AddToCalendarButtonProps = {
  /** The page's own calendar, listed first in the dialog. */
  first?: CalendarFeed;
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  className?: string;
  children?: ReactNode;
};

/** "Sync calendar": the same button wherever it appears, opening the dialog above. */
export function AddToCalendarButton({
  first,
  variant,
  size = 'md',
  className,
  children = 'Sync calendar',
}: AddToCalendarButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setIsOpen(true)}>
        <CalendarIcon className="size-4" />
        {children}
      </Button>
      <CalendarSyncDialog isOpen={isOpen} onClose={() => setIsOpen(false)} first={first} />
    </>
  );
}
