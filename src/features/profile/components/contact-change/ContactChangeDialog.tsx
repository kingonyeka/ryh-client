'use client';

import { useId, useState } from 'react';

import { Dialog } from '@/components/ui/Dialog';
import { secondsUntil } from '@/hooks/useCountdown';
import { getErrorCode } from '@/lib/api-client';
import { getRetryAfterSeconds } from '@/lib/rate-limit';

import type { ContactKind } from '../../api';
import { CONTACT_CHANGE_ERROR } from '../../contact-change-errors';
import { useRequestContactChange } from '../../hooks/useContactChange';
import { ContactCodeStep, type SentCode } from './ContactCodeStep';
import { RESEND_WAIT_SECONDS } from './copy';
import { NewContactStep } from './NewContactStep';

type ContactChangeDialogProps = {
  kind: ContactKind;
  hasCurrent: boolean;
  isOpen: boolean;
  onClose: () => void;
};

/**
 * Not designed: Profile → change (or add) the email or mobile number. The new address first,
 * then the code sent to it; nothing changes until the code is confirmed.
 */
export function ContactChangeDialog({
  kind,
  hasCurrent,
  isOpen,
  onClose,
}: ContactChangeDialogProps) {
  const titleId = useId();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={titleId}>
      <ContactChangeSteps kind={kind} hasCurrent={hasCurrent} titleId={titleId} onClose={onClose} />
    </Dialog>
  );
}

type ContactChangeStepsProps = {
  kind: ContactKind;
  hasCurrent: boolean;
  titleId: string;
  onClose: () => void;
};

function ContactChangeSteps({ kind, hasCurrent, titleId, onClose }: ContactChangeStepsProps) {
  const request = useRequestContactChange(kind);
  const [sent, setSent] = useState<SentCode>();

  function send(value: string) {
    request.mutate(value, {
      onSuccess: ({ sentTo, resendAvailableAt }) => {
        const wait = resendAvailableAt ? secondsUntil(resendAvailableAt) : undefined;
        setSent({ value, sentTo, waitSeconds: wait ?? RESEND_WAIT_SECONDS });
      },
      onError: (error) => {
        // A code went to this address a moment ago (the dialog was closed and opened again).
        if (getErrorCode(error) !== CONTACT_CHANGE_ERROR.resendTooSoon) return;
        setSent({
          value,
          sentTo: value,
          waitSeconds: getRetryAfterSeconds(error) ?? RESEND_WAIT_SECONDS,
        });
      },
    });
  }

  if (sent) return <ContactCodeStep kind={kind} sent={sent} titleId={titleId} onClose={onClose} />;
  return (
    <NewContactStep
      kind={kind}
      hasCurrent={hasCurrent}
      titleId={titleId}
      isSending={request.isPending}
      error={request.error}
      onSend={send}
      onClose={onClose}
    />
  );
}
