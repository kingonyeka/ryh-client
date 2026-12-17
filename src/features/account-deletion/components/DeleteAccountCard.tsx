'use client';

import { useId, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TrashIcon } from '@/components/ui/icons';
import type { Account } from '@/lib/auth';

import { DAYS_TO_CHANGE_MIND } from '../constants';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { DeletionBanner } from './DeletionBanner';

/** DA·01, at the end of the Security tab; once it's scheduled, the date and the way back. */
export function DeleteAccountCard({ account }: { account: Account }) {
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);

  if (account.deletionScheduledFor) return <DeletionBanner account={account} />;

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-lg border border-border bg-background px-4 py-6 md:flex-row md:items-center md:px-6"
    >
      <div className="flex flex-1 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-orange-100 text-accent"
        >
          <TrashIcon className="size-5" />
        </span>
        <div>
          <h2 id={titleId} className="text-body-lg font-bold text-heading">
            Delete your account
          </h2>
          <p className="text-caption text-muted">
            Close your account and remove your data. You have {DAYS_TO_CHANGE_MIND} days to change
            your mind.
          </p>
        </div>
      </div>
      <Button variant="secondary" size="md" onClick={() => setIsOpen(true)}>
        Delete account
      </Button>
      <DeleteAccountDialog account={account} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </section>
  );
}
