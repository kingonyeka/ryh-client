'use client';

import { useMutation } from '@tanstack/react-query';
import { useId, useState, type ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button, type ButtonVariant } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Dialog } from '@/components/ui/Dialog';
import { CheckCircleIcon, CloseIcon } from '@/components/ui/icons';
import { getCalendarLinks } from '@/features/enrollment';
import { formatDate } from '@/lib/dates';

import { createVisitsFeed } from '../api';
import { useCalendarAdded } from '../calendar-added';

/** The calendars the API gives: every consultation, or every class and deadline of the program. */
export type CalendarFeed = 'consultations' | 'program';

const FEEDS = {
  consultations: {
    title: 'Your consultations',
    detail: 'Every call with Dr. Dieter. Moved and cancelled calls update by themselves.',
    create: createVisitsFeed,
  },
  program: {
    title: 'Your program',
    detail: 'Live classes, assignments and quizzes. Moved classes update by themselves.',
    create: getCalendarLinks,
  },
} as const;

const CALENDARS = [
  { label: 'Google', key: 'googleUrl' },
  { label: 'Apple', key: 'webcalUrl' },
  { label: 'Outlook', key: 'outlookUrl' },
] as const;

/**
 * One calendar. The link is only made when asked for: every new one stops the one before, so
 * making it on opening would quietly break a calendar that's already synced.
 */
function FeedSection({ feed }: { feed: CalendarFeed }) {
  const { title, detail, create } = FEEDS[feed];
  const link = useMutation({ mutationFn: () => create() });
  const calendar = useCalendarAdded();
  const addedAt = calendar.addedAt(feed);

  return (
    <section aria-label={title} className="rounded-lg border border-border p-5">
      <h3 className="text-body-lg font-semibold text-heading">{title}</h3>
      <p className="mt-1 text-body-sm text-muted">{detail}</p>
      {link.isError && (
        <Alert tone="error" title="We couldn't make your calendar link" className="mt-4">
          Please check your connection and try again.
        </Alert>
      )}
      {link.data ? (
        <div className="mt-4">
          <p role="status" className="text-body-sm font-semibold text-heading">
            Choose your calendar:
          </p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {CALENDARS.map(({ label, key }) => (
              <ButtonLink
                key={key}
                href={link.data[key]}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
                onClick={() => calendar.markAdded(feed)}
              >
                {label}
                <span className="sr-only"> Calendar (opens in a new tab)</span>
              </ButtonLink>
            ))}
          </div>
        </div>
      ) : (
        <>
          {addedAt && (
            <p className="mt-4 flex items-center gap-2 text-body-sm font-semibold text-success-strong">
              <CheckCircleIcon className="size-4" />
              Added to your calendar on {formatDate(addedAt)}
            </p>
          )}
          <Button
            size="sm"
            variant={addedAt ? 'secondary' : 'primary'}
            className="mt-4"
            isLoading={link.isPending}
            loadingLabel="Making your calendar link…"
            onClick={() => link.mutate()}
          >
            {addedAt ? 'Get a new link' : 'Get the link'}
            <span className="sr-only"> for {title.toLowerCase()}</span>
          </Button>
        </>
      )}
    </section>
  );
}

type CalendarSyncDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  feeds: readonly CalendarFeed[];
};

/** Not designed: subscribe in Google, Apple or Outlook. */
export function CalendarSyncDialog({ isOpen, onClose, feeds }: CalendarSyncDialogProps) {
  const titleId = useId();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-6 text-left md:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-h3 text-heading">
            Add to your calendar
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
        {feeds.map((feed) => (
          <FeedSection key={feed} feed={feed} />
        ))}
        <p className="text-caption text-muted">
          Already added it? You don&apos;t need a new link: a new one replaces the old one, which
          then stops updating. Keep the link to yourself: anyone who has it can see these dates.
        </p>
      </div>
    </Dialog>
  );
}

type AddToCalendarButtonProps = {
  feeds: readonly CalendarFeed[];
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  className?: string;
  children?: ReactNode;
  /** Once added on this browser (default "Added to calendar"). */
  addedChildren?: ReactNode;
};

/** "Add to calendar": opens the dialog above. */
export function AddToCalendarButton({
  feeds,
  variant,
  size = 'md',
  className,
  children = 'Add to calendar',
  addedChildren = 'Added to calendar',
}: AddToCalendarButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  // After it's been added it says so, and still opens to get a new link (feedback round 5).
  const isAdded = useCalendarAdded().isAdded(feeds);

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => setIsOpen(true)}>
        {isAdded ? (
          <>
            <CheckCircleIcon className="size-4" />
            {addedChildren}
          </>
        ) : (
          children
        )}
      </Button>
      <CalendarSyncDialog isOpen={isOpen} onClose={() => setIsOpen(false)} feeds={feeds} />
    </>
  );
}
