'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DialogHeading } from '@/components/ui/DialogHeading';
import { OtpInput } from '@/components/ui/OtpInput';
import { useToast } from '@/components/ui/ToastProvider';
import { formatShortCountdown, secondsUntil, useCountdown } from '@/hooks/useCountdown';
import { getErrorCode } from '@/lib/api-client';
import { getRetryAfterSeconds } from '@/lib/rate-limit';

import type { ContactKind } from '../../api';
import {
  CONTACT_CHANGE_ERROR,
  describeCodeError,
  describeContactProblem,
} from '../../contact-change-errors';
import { useRequestContactChange, useVerifyContactChange } from '../../hooks/useContactChange';
import { CODE_LENGTH, CONTACT_COPY, RESEND_WAIT_SECONDS } from './copy';

const EMPTY_CODE: readonly string[] = Array.from({ length: CODE_LENGTH }, () => '');

/** The new address, where the API says the code went, and the wait before another. */
export type SentCode = { value: string; sentTo: string; waitSeconds: number };

type ContactCodeStepProps = {
  kind: ContactKind;
  sent: SentCode;
  titleId: string;
  onClose: () => void;
};

/** Not designed: the code from the new email or number, as in deleting an account (DA·03). */
export function ContactCodeStep({ kind, sent, titleId, onClose }: ContactCodeStepProps) {
  const id = useId();
  const firstBoxId = `${id}-code`;
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const copy = CONTACT_COPY[kind];
  const toast = useToast();
  const confirm = useVerifyContactChange(kind);
  const resend = useRequestContactChange(kind);
  const { secondsLeft, isRunning, start } = useCountdown(RESEND_WAIT_SECONDS);
  const [digits, setDigits] = useState(EMPTY_CODE);

  useEffect(() => start(sent.waitSeconds), [sent.waitSeconds, start]);
  // The field that had the focus is gone with the first step.
  useEffect(() => document.getElementById(firstBoxId)?.focus(), [firstBoxId]);

  const code = digits.join('');
  const codeError = confirm.isError ? describeCodeError(confirm.error) : undefined;
  const problem =
    confirm.isError && !codeError
      ? describeContactProblem(confirm.error, "We couldn't save the change")
      : resend.isError && getErrorCode(resend.error) !== CONTACT_CHANGE_ERROR.resendTooSoon
        ? describeContactProblem(resend.error, "We couldn't send a new code")
        : undefined;

  function handleCodeChange(next: string[]) {
    setDigits(next);
    if (confirm.isError) confirm.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resend.reset();
    confirm.mutate(code, {
      onSuccess: () => {
        toast.show({ title: copy.toastTitle, description: copy.toastBody });
        onClose();
      },
    });
  }

  function handleResend() {
    confirm.reset();
    resend.mutate(sent.value, {
      onSuccess: ({ resendAvailableAt }) => {
        const wait = resendAvailableAt ? secondsUntil(resendAvailableAt) : undefined;
        start(wait ?? RESEND_WAIT_SECONDS);
        setDigits(EMPTY_CODE);
        document.getElementById(firstBoxId)?.focus();
      },
      onError: (error) => {
        if (getErrorCode(error) === CONTACT_CHANGE_ERROR.resendTooSoon) {
          start(getRetryAfterSeconds(error) ?? RESEND_WAIT_SECONDS);
        }
      },
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 md:p-8">
      <DialogHeading id={titleId} title="Enter the code" onClose={onClose} />
      <p className="mt-4 text-body text-muted">
        {copy.sentBy} <span className="font-semibold break-all text-heading">{sent.sentTo}</span>.{' '}
        {copy.confirmLead}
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
        isDisabled={confirm.isPending}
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
            disabled={resend.isPending || confirm.isPending}
            className="rounded-sm font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
          >
            Send a new code
          </button>
        )}
      </p>
      <p role="status" className="sr-only">
        {resend.isSuccess ? 'We sent a new code. Only the newest one works.' : ''}
      </p>

      {problem && (
        <Alert tone="error" title={problem.title} className="mt-5">
          {problem.body}
        </Alert>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 md:mt-10 md:flex-row">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={confirm.isPending}
          className="md:w-46"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={code.length < CODE_LENGTH}
          isLoading={confirm.isPending}
          loadingLabel="Saving…"
          className="md:flex-1"
        >
          Confirm
        </Button>
      </div>
    </form>
  );
}
