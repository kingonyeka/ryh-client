'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { getErrorCode } from '@/lib/api-client';
import { getCurrentAccount, setAccessToken, type Account } from '@/lib/auth';
import { maskEmail } from '@/lib/mask-email';
import { isTemporaryError } from '@/lib/retry';

import { scheduleDeletion, type DeletionConfirmation } from '../api';
import { leaveClosingNotice } from '../closing-notice';
import { ACCOUNT_CLOSING_ROUTE } from '../constants';
import { DELETION_ERROR } from '../deletion-errors';

const MAYBE_DONE: ReadonlySet<string | undefined> = new Set([
  DELETION_ERROR.noCode,
  DELETION_ERROR.alreadyScheduled,
]);

/**
 * Confirms the deletion. If the answer got lost on the way, or an earlier try used the code, it may
 * have worked: the account says so, and telling someone it failed would be wrong.
 */
async function confirmDeletion(confirmation: DeletionConfirmation) {
  try {
    return await scheduleDeletion(confirmation);
  } catch (error) {
    if (!isTemporaryError(error) && !MAYBE_DONE.has(getErrorCode(error))) throw error;
    const account = await getCurrentAccount().catch(() => null);
    if (!account?.deletionScheduledFor) throw error;
    return { scheduledFor: account.deletionScheduledFor };
  }
}

/** DA·03 "Delete my account": signed out everywhere, then DA·04. */
export function useDeleteAccount(account: Account) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: confirmDeletion,
    onSuccess: ({ scheduledFor }) => {
      leaveClosingNotice(queryClient, {
        scheduledFor,
        sentTo: maskEmail(account.email),
        timeZone: account.timeZone,
      });
      setAccessToken(null);
      // The cached account goes once DA·04 is open: without it, this page would go to log in.
      router.push(ACCOUNT_CLOSING_ROUTE);
    },
  });
}
