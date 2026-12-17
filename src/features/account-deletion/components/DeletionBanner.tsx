'use client';

import { useId } from 'react';

import { Button } from '@/components/ui/Button';
import { ClockIcon } from '@/components/ui/icons';
import type { Account } from '@/lib/auth';
import { cn } from '@/lib/utils';

import { deletionDay, requestedDay } from '../dates';
import { describeDeletionError } from '../deletion-errors';
import { useKeepAccount } from '../hooks/useKeepAccount';

type DeletionBannerProps = {
  account: Pick<Account, 'deletionScheduledFor' | 'timeZone'>;
  className?: string;
};

/** DA·05: the account is closing, and the way to keep it. Nothing when it isn't. */
export function DeletionBanner({ account, className }: DeletionBannerProps) {
  const titleId = useId();
  const keep = useKeepAccount();
  const { deletionScheduledFor: scheduledFor, timeZone } = account;
  if (!scheduledFor) return null;

  const problem = keep.isError
    ? describeDeletionError(keep.error, "We couldn't cancel the deletion")
    : undefined;

  return (
    <section
      aria-labelledby={titleId}
      className={cn('rounded-lg border border-primary bg-orange-100 px-4 py-4 md:px-6', className)}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex flex-1 gap-4 md:items-center">
          <ClockIcon className="size-6 text-accent" />
          <div>
            <h2 id={titleId} className="text-body-lg font-bold text-heading">
              Your account will be deleted on {deletionDay(scheduledFor, timeZone)}
            </h2>
            <p className="text-caption text-muted">
              You asked to delete it on {requestedDay(scheduledFor, timeZone)}. Keep it and nothing
              changes.
            </p>
          </div>
        </div>
        <Button
          size="md"
          isLoading={keep.isPending}
          loadingLabel="Cancelling the deletion…"
          onClick={() => keep.mutate()}
        >
          Keep my account
        </Button>
      </div>
      {problem && (
        <p role="alert" className="mt-3 text-body-sm text-error-strong">
          <strong>{problem.title}.</strong> {problem.body}
        </p>
      )}
    </section>
  );
}
