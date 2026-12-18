'use client';

import { useId } from 'react';

import { LockIcon } from '@/components/ui/icons';
import { DeleteAccountCard } from '@/features/account-deletion';
import { useAccount } from '@/hooks/useAccount';

import { useTimeAgo } from '../hooks/useTimeAgo';
import { ChangePasswordForm } from './ChangePasswordForm';

/** PF·02 Security tab, with DA·01 at the end. ProfileLayout only shows it once the account has loaded. */
export function SecuritySettings() {
  const headingId = useId();
  const { data: account } = useAccount();
  const changedAgo = useTimeAgo(account?.passwordChangedAt ?? null);
  if (!account) return null;

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby={headingId}
        className="rounded-lg border border-border bg-background px-4 pt-6 pb-6 md:px-6"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface text-foreground"
          >
            <LockIcon className="size-5" />
          </span>
          <div>
            <h2 id={headingId} className="text-subheading font-medium text-heading">
              Change password
            </h2>
            {changedAgo && <p className="text-caption text-muted">Last changed {changedAgo}</p>}
          </div>
        </div>
        <ChangePasswordForm account={account} />
      </section>
      <DeleteAccountCard account={account} />
    </div>
  );
}
