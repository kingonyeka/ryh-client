'use client';

import { useId, useState } from 'react';

import { Dialog } from '@/components/ui/Dialog';
import { secondsUntil } from '@/hooks/useCountdown';
import { getErrorCode } from '@/lib/api-client';
import type { Account } from '@/lib/auth';
import { maskEmail } from '@/lib/mask-email';
import { getRetryAfterSeconds } from '@/lib/rate-limit';

import { RESEND_WAIT_SECONDS, type DeletionReason } from '../constants';
import { DELETION_ERROR } from '../deletion-errors';
import { useRequestDeletionCode } from '../hooks/useRequestDeletionCode';
import { DeleteCodeStep, type SentCode } from './DeleteCodeStep';
import { DeleteReasonStep } from './DeleteReasonStep';

type DeleteAccountDialogProps = { account: Account; isOpen: boolean; onClose: () => void };

/** DA·02 (why), then DA·03 (the emailed code). Nothing changes until the code is confirmed. */
export function DeleteAccountDialog({ account, isOpen, onClose }: DeleteAccountDialogProps) {
  const titleId = useId();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={titleId}>
      <DeleteAccountSteps account={account} titleId={titleId} onClose={onClose} />
    </Dialog>
  );
}

type DeleteAccountStepsProps = { account: Account; titleId: string; onClose: () => void };

function DeleteAccountSteps({ account, titleId, onClose }: DeleteAccountStepsProps) {
  const request = useRequestDeletionCode();
  const [reason, setReason] = useState<DeletionReason>();
  const [sent, setSent] = useState<SentCode>();

  function sendCode() {
    request.mutate(undefined, {
      onSuccess: ({ sentTo, resendAvailableAt }) =>
        setSent({ sentTo, waitSeconds: secondsUntil(resendAvailableAt) ?? RESEND_WAIT_SECONDS }),
      onError: (error) => {
        // Closed and opened again: the code sent a moment ago still works.
        if (getErrorCode(error) !== DELETION_ERROR.resendTooSoon) return;
        setSent({
          sentTo: maskEmail(account.email),
          waitSeconds: getRetryAfterSeconds(error) ?? RESEND_WAIT_SECONDS,
        });
      },
    });
  }

  if (sent) {
    return (
      <DeleteCodeStep
        account={account}
        reason={reason}
        sent={sent}
        titleId={titleId}
        onClose={onClose}
      />
    );
  }
  return (
    <DeleteReasonStep
      reason={reason}
      onReasonChange={setReason}
      titleId={titleId}
      onClose={onClose}
      onContinue={sendCode}
      isSending={request.isPending}
      error={request.error}
    />
  );
}
