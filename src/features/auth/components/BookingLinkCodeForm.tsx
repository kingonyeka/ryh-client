'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowRightIcon, ClockIcon } from '@/components/ui/icons';
import { OtpInput } from '@/components/ui/OtpInput';
import { formatShortCountdown, secondsUntil, useCountdown } from '@/hooks/useCountdown';
import { getErrorCode } from '@/lib/api-client';
import { meetsPasswordRules } from '@/lib/password-strength';
import { getRetryAfterSeconds } from '@/lib/rate-limit';
import type { SessionResponse } from '@/lib/auth';

import {
  BOOKING_LINK_ERROR,
  describeBookingLinkError,
  passwordErrorOf,
} from '../booking-link-errors';
import { useConfirmBookingLink, useResendBookingLinkCode } from '../hooks/useBookingLink';
import type { BookingLinkChallenge, CodeChannel } from '../types';
import { BookingLinkPassword } from './BookingLinkPassword';

export const CODE_LENGTH = 6;
const EMPTY_CODE: readonly string[] = Array.from({ length: CODE_LENGTH }, () => '');
// The API's wait between codes (30 seconds) when it doesn't say.
const RESEND_COOLDOWN_SECONDS = 30;
const LABEL_ID = 'booking-code-label';
const FIRST_BOX_ID = 'booking-code';
const LINK_CLASSES =
  'rounded-sm font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60';

type BookingLinkCodeFormProps = {
  challenge: BookingLinkChallenge;
  onChallengeChange: (challenge: BookingLinkChallenge) => void;
  /** Signed in: with `passwordSet`, show 16c; otherwise go to the dashboard. */
  onSignedIn: (session: SessionResponse, passwordSet: boolean) => void;
};

/** 16 / 16b: the code from the text (or email), and an optional password. */
export function BookingLinkCodeForm({
  challenge,
  onChallengeChange,
  onSignedIn,
}: BookingLinkCodeFormProps) {
  const confirm = useConfirmBookingLink();
  const resend = useResendBookingLinkCode();
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const [digits, setDigits] = useState<readonly string[]>(EMPTY_CODE);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [password, setPassword] = useState('');

  const { start } = cooldown;
  useEffect(() => {
    start(secondsUntil(challenge.resendAvailableAt) ?? RESEND_COOLDOWN_SECONDS);
  }, [challenge.resendAvailableAt, start]);

  const code = digits.join('');
  const isComplete = /^\d{6}$/.test(code);
  const passwordError = confirm.isError ? passwordErrorOf(confirm.error) : undefined;
  const codeError =
    confirm.isError && !passwordError ? describeBookingLinkError(confirm.error) : null;
  const isCodeWrong = getErrorCode(confirm.error) === BOOKING_LINK_ERROR.codeInvalid;
  const resendError =
    resend.isError && getErrorCode(resend.error) !== BOOKING_LINK_ERROR.resendTooSoon
      ? describeBookingLinkError(resend.error)
      : null;
  const shownError = codeError ?? resendError;
  const otherChannel: CodeChannel | null =
    challenge.channel === 'sms' && challenge.channels.email
      ? 'email'
      : challenge.channel === 'email' && challenge.channels.sms
        ? 'sms'
        : null;

  function submit(withPassword: boolean) {
    // istanbul ignore if -- the buttons are disabled until all six digits are in.
    if (!isComplete) return;
    resend.reset();
    confirm.mutate(
      {
        challengeId: challenge.challengeId,
        code,
        ...(withPassword && { password }),
      },
      { onSuccess: (session) => onSignedIn(session, session.passwordSet) },
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(isPasswordOpen);
  }

  function sendCode(channel?: CodeChannel) {
    confirm.reset();
    resend.mutate(
      { challengeId: challenge.challengeId, channel },
      {
        onSuccess: (next) => {
          onChallengeChange(next);
          setDigits(EMPTY_CODE);
          document.getElementById(FIRST_BOX_ID)?.focus();
        },
        onError: (error) => {
          if (getErrorCode(error) === BOOKING_LINK_ERROR.resendTooSoon) {
            start(getRetryAfterSeconds(error) ?? RESEND_COOLDOWN_SECONDS);
          }
        },
      },
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-7 flex flex-col">
      <p id={LABEL_ID} className="text-label font-bold text-heading">
        Verification code
      </p>
      <OtpInput
        id={FIRST_BOX_ID}
        value={digits}
        onChange={(next) => {
          setDigits(next);
          if (confirm.isError) confirm.reset();
        }}
        labelledBy={LABEL_ID}
        hasError={isCodeWrong}
        className="mt-2"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-caption">
        {cooldown.isRunning ? (
          <p className="flex items-center gap-2 text-muted">
            <ClockIcon className="size-4" />
            Resend code in {formatShortCountdown(cooldown.secondsLeft)}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => sendCode()}
            disabled={resend.isPending}
            className={LINK_CLASSES}
          >
            Resend code
          </button>
        )}
        {otherChannel && (
          <button
            type="button"
            onClick={() => sendCode(otherChannel)}
            disabled={resend.isPending}
            className={LINK_CLASSES}
          >
            {otherChannel === 'email' ? 'Send to email instead' : 'Text me instead'}
          </button>
        )}
      </div>

      {shownError && (
        <Alert key={confirm.submittedAt} tone="error" title={shownError.title} className="mt-5">
          {shownError.body}
        </Alert>
      )}
      {resend.isSuccess && (
        <Alert tone="success" title="New code sent" className="mt-5">
          Only the most recent code will work.
        </Alert>
      )}

      <div className="mt-6">
        <BookingLinkPassword
          isOpen={isPasswordOpen}
          onToggle={() => setIsPasswordOpen((open) => !open)}
          password={password}
          onPasswordChange={(next) => {
            setPassword(next);
            if (confirm.isError) confirm.reset();
          }}
          error={passwordError}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        isFullWidth
        disabled={!isComplete || (isPasswordOpen && !meetsPasswordRules(password))}
        isLoading={confirm.isPending}
        loadingLabel="Signing you in…"
        className="mt-7"
      >
        {isPasswordOpen ? 'Save password & continue' : 'Confirm & continue'}
        <ArrowRightIcon className="size-5" />
      </Button>
      {isPasswordOpen && (
        <button
          type="button"
          onClick={() => submit(false)}
          disabled={!isComplete || confirm.isPending}
          className="mt-5 self-center rounded-sm text-body-md font-bold text-orange-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
        >
          Skip for now, I&apos;ll use email links
        </button>
      )}
    </form>
  );
}
