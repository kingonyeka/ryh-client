'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { OtpInput } from '@/components/ui/OtpInput';
import { formatShortCountdown, secondsUntil, useCountdown } from '@/hooks/useCountdown';
import { getErrorCode } from '@/lib/api-client';
import type { Account } from '@/lib/auth';
import { getRetryAfterSeconds } from '@/lib/rate-limit';

import { CODE_LENGTH, RESEND_WAIT_SECONDS, type DeletionReason } from '../constants';
import { deletionDayFrom } from '../dates';
import { DELETION_ERROR, describeCodeError, describeDeletionError } from '../deletion-errors';
import { useDeleteAccount } from '../hooks/useDeleteAccount';
import { useRequestDeletionCode } from '../hooks/useRequestDeletionCode';
import { DialogHeading } from '@/components/ui/DialogHeading';

const EMPTY_CODE: readonly string[] = Array.from({ length: CODE_LENGTH }, () => '');

/** Where the code went, and the wait before another can be sent. */
export type SentCode = { sentTo: string; waitSeconds: number };

type DeleteCodeStepProps = {
  account: Account;
  reason: DeletionReason | undefined;
  sent: SentCode;
  titleId: string;
  onClose: () => void;
};

/** DA·03: the code from the email, and a tick that they know what it means. */
export function DeleteCodeStep({ account, reason, sent, titleId, onClose }: DeleteCodeStepProps) {
  const id = useId();
  const firstBoxId = `${id}-code`;
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const confirm = useDeleteAccount(account);
  const resend = useRequestDeletionCode();
  const { secondsLeft, isRunning, start } = useCountdown(RESEND_WAIT_SECONDS);
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [hasUnderstood, setHasUnderstood] = useState(false);
  const [day] = useState(() => deletionDayFrom(new Date(), account.timeZone));

  useEffect(() => start(sent.waitSeconds), [sent.waitSeconds, start]);
  // The button that had the focus is gone with the first step.
  useEffect(() => document.getElementById(firstBoxId)?.focus(), [firstBoxId]);

  const code = digits.join('');
  const codeError = confirm.isError ? describeCodeError(confirm.error) : undefined;
  const problem =
    confirm.isError && !codeError
      ? describeDeletionError(confirm.error, "We couldn't delete your account")
      : resend.isError && getErrorCode(resend.error) !== DELETION_ERROR.resendTooSoon
        ? describeDeletionError(resend.error, "We couldn't send a new code")
        : undefined;
  // Still busy after it works, until the next page opens.
  const isDeleting = confirm.isPending || confirm.isSuccess;

  function handleCodeChange(next: string[]) {
    setDigits(next);
    if (confirm.isError) confirm.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resend.reset();
    confirm.mutate({ code, reason });
  }

  function handleResend() {
    confirm.reset();
    resend.mutate(undefined, {
      onSuccess: ({ resendAvailableAt }) => {
        start(secondsUntil(resendAvailableAt) ?? RESEND_WAIT_SECONDS);
        setDigits(EMPTY_CODE);
        document.getElementById(firstBoxId)?.focus();
      },
      onError: (error) => {
        if (getErrorCode(error) === DELETION_ERROR.resendTooSoon) {
          start(getRetryAfterSeconds(error) ?? RESEND_WAIT_SECONDS);
        }
      },
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 md:p-8">
      <DialogHeading id={titleId} title="Confirm it’s you" onClose={onClose} />
      <p className="mt-4 text-body text-muted">
        We sent a {CODE_LENGTH}-digit code to {sent.sentTo}. Enter it to delete your account.
      </p>

      <p id={labelId} className="mt-8 text-body font-bold text-heading md:mt-10">
        Code
      </p>
      <OtpInput
        id={firstBoxId}
        value={digits}
        onChange={handleCodeChange}
        labelledBy={labelId}
        describedBy={hintId}
        hasError={Boolean(codeError)}
        isDisabled={isDeleting}
        isCompact
        className="mt-2"
      />
      <div id={hintId} className="mt-2 text-caption">
        {codeError ? (
          <p role="alert" className="text-error-field">
            {codeError}
          </p>
        ) : (
          <p className="text-muted">The code works for 10 minutes</p>
        )}
      </div>

      <p className="mt-5 flex flex-wrap gap-x-2 text-caption text-muted">
        Didn&apos;t get it?
        {isRunning ? (
          <span>You can send a new code in {formatShortCountdown(secondsLeft)}</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resend.isPending || isDeleting}
            className="rounded-sm font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
          >
            Send a new code
          </button>
        )}
      </p>
      <p role="status" className="sr-only">
        {resend.isSuccess ? 'We sent a new code. Only the newest one works.' : ''}
      </p>

      <Checkbox
        label={`I understand my account and data will be deleted on ${day}, and I can’t get them back after that.`}
        checked={hasUnderstood}
        onChange={({ target }) => setHasUnderstood(target.checked)}
        disabled={isDeleting}
        // Two lines: the box sits beside the first, as drawn.
        className="mt-5 [&>label]:items-start"
      />

      {problem && (
        <Alert tone="error" title={problem.title} className="mt-5">
          {problem.body}
        </Alert>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 md:mt-10 md:flex-row">
        <Button variant="secondary" onClick={onClose} disabled={isDeleting} className="md:w-46">
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={code.length < CODE_LENGTH || !hasUnderstood}
          isLoading={isDeleting}
          loadingLabel="Deleting your account…"
          className="md:flex-1"
        >
          Delete my account
        </Button>
      </div>
    </form>
  );
}
