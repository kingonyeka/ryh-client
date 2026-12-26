'use client';

import { useQuery } from '@tanstack/react-query';
import { useId } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Dialog } from '@/components/ui/Dialog';
import { CalendarIcon, CloseIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';

import { createFeed } from '../api';
import { useCalendarSync } from '../hooks/useCalendarSync';

export const CALENDAR_LINK_QUERY_KEY = ['calendar-feed', 'link'] as const;

type CalendarSyncDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

/**
 * Not designed: "Sync calendar", one link for everything (newest fixes: Google only). It says
 * when the calendar has synced: the API knows once Google first reads the link.
 */
export function CalendarSyncDialog({ isOpen, onClose }: CalendarSyncDialogProps) {
  const titleId = useId();
  const { status, hasOnlyProgramFeed } = useCalendarSync('consultations', { isWatching: isOpen });
  // The same link every time, so it's asked for once, as soon as the dialog opens.
  const link = useQuery({
    queryKey: CALENDAR_LINK_QUERY_KEY,
    queryFn: createFeed,
    enabled: isOpen,
    staleTime: Infinity,
  });
  const isSynced = status === 'synced';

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
            className="flex size-9 shrink-0 press items-center justify-center rounded-md border border-border-field text-foreground hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <p className="text-body text-muted">
          Every consultation with Dr. Dieter, and the 12-week program&apos;s classes and deadlines
          when you&apos;re in it. Moved and cancelled ones update by themselves.
        </p>
        {isSynced && (
          <Alert tone="success" title="Your calendar is synced">
            It updates by itself, so there&apos;s nothing more to do.
          </Alert>
        )}
        {!isSynced && hasOnlyProgramFeed && (
          <Alert tone="info" title="You added the program calendar before">
            This one has your classes too. Once it&apos;s added, remove &ldquo;Reclaim
            coaching&rdquo; from Google Calendar so classes don&apos;t show twice.
          </Alert>
        )}
        {link.isError && (
          <Alert tone="error" title="We couldn't make your calendar link">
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
        {link.isPending && !link.isError && (
          <SkeletonGroup label="Making your calendar link">
            <Skeleton className="h-10 w-56" />
          </SkeletonGroup>
        )}
        {link.data && (
          <ButtonLink
            href={link.data.googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant={isSynced ? 'secondary' : 'primary'}
            size="sm"
            className="self-start"
          >
            <CalendarIcon className="size-4" />
            {isSynced ? 'Add to another Google Calendar' : 'Add to Google Calendar'}
            <span className="sr-only"> (opens in a new tab)</span>
          </ButtonLink>
        )}
        {link.data && !isSynced && (
          <p className="text-caption text-muted">
            Added it? This says so once Google first reads your calendar, usually within a few
            minutes.
          </p>
        )}
        <p className="text-caption text-muted">
          Keep the link to yourself: anyone who has it can see these dates.
        </p>
      </div>
    </Dialog>
  );
}
