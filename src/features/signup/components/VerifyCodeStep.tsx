'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';

import { ApiError } from '@/lib/api-client';
import { getRetryAfterSeconds } from '@/lib/rate-limit';
import { AuthCard } from '@/components/ui/AuthCard';

import { RESEND_COOLDOWN_SECONDS, SIGNUP_ROUTES } from '../constants';
import { secondsUntil, useCountdown } from '@/hooks/useCountdown';
import { useRequiredSignupState } from '../hooks/useRequiredSignupState';
import { useResendCode } from '../hooks/useResendCode';
import { useVerifyCode } from '../hooks/useVerifyCode';
import { CODE_LENGTH, codeSchema } from '../schemas';
import { isErrorCode, SIGNUP_ERROR } from '../signup-errors';
import { ResendCode } from './ResendCode';

import { SignupErrorAlert } from './SignupErrorAlert';

type Mode = 'entering' | 'invalid' | 'resent';
type CopyKey = Mode | 'enteringTexted';

// SU·02 (entering), SU·03 (invalid) and SU·04 (resent) share this screen.
const COPY: Record<CopyKey, { title: string; description: string }> = {
  entering: { title: 'Enter your code', description: 'We sent a 6-digit code to your email' },
  // "entering" when the code also went by text (sentTo includes "sms").
  enteringTexted: {
    title: 'Enter your code',
    description: 'We sent a 6-digit code to your email and phone',
  },
  invalid: {
    title: "Let's try that again",
    description:
      "That code didn't work. It may be mistyped or more than 10 minutes old. We sent it to:",
  },
  resent: {
    title: 'A new code is on its way',
    description: 'We sent a new code to:',
  },
};

const EMPTY_CODE: readonly string[] = Array.from({ length: CODE_LENGTH }, () => '');
const LABEL_ID = 'verification-code-label';
const HINT_ID = 'verification-code-hint';
const FIRST_BOX_ID = 'verification-code';

const TEXT_LINK_CLASSES =
  'self-start rounded-sm text-label font-bold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** "2 tries left." from a code_invalid error, or nothing if the API didn't say. */
function triesLeft(error: unknown) {
  const remaining =
    error instanceof ApiError
      ? error.problem.attemptsRemaining
      : /* istanbul ignore next -- only called for code_invalid, an ApiError */ undefined;
  if (typeof remaining !== 'number') return '';
  return ` ${remaining} ${remaining === 1 ? 'try' : 'tries'} left.`;
}

export function VerifyCodeStep() {
  const router = useRouter();
  const { state, update } = useRequiredSignupState(['registrationId', 'email']);
  const verify = useVerifyCode();
  const resend = useResendCode();
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const [digits, setDigits] = useState<readonly string[]>(EMPTY_CODE);
  const [mode, setMode] = useState<Mode>('entering');
  const [hasCodeError, setHasCodeError] = useState(false);

  // The API says where the code went; without its answer, a phone means it was texted too.
  const isTexted = state.sentTo ? state.sentTo.includes('sms') : Boolean(state.phone);
  const copyKey: CopyKey = mode === 'entering' && isTexted ? 'enteringTexted' : mode;
  const code = digits.join('');
  const isComplete = codeSchema.safeParse(code).success;
  const isWrongCode = verify.isError && isErrorCode(verify.error, SIGNUP_ERROR.codeInvalid);
  // "Too soon" is shown by the countdown itself, not as an error.
  const resendError =
    resend.isError && !isErrorCode(resend.error, SIGNUP_ERROR.resendTooSoon)
      ? resend.error
      : undefined;
  const otherError = verify.isError && !isWrongCode ? verify.error : resendError;

  function handleCodeChange(next: string[]) {
    setDigits(next);
    setHasCodeError(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // istanbul ignore if -- "Verify" is disabled until all six digits are in.
    if (!isComplete) return;
    resend.reset();
    verify.mutate(
      { registrationId: state.registrationId, code },
      {
        onSuccess: ({ registrationToken }) => {
          update({ registrationToken });
          router.push(SIGNUP_ROUTES.password);
        },
        onError: (error) => {
          const isCodeProblem =
            isErrorCode(error, SIGNUP_ERROR.codeInvalid) ||
            isErrorCode(error, SIGNUP_ERROR.tooManyAttempts);
          if (!isCodeProblem) return;
          setMode('invalid');
          setHasCodeError(true);
        },
      },
    );
  }

  function handleResend() {
    verify.reset();
    resend.mutate(
      { registrationId: state.registrationId },
      {
        onSuccess: ({ resendAvailableAt }) => {
          setMode('resent');
          setDigits(EMPTY_CODE);
          setHasCodeError(false);
          cooldown.start(secondsUntil(resendAvailableAt) ?? RESEND_COOLDOWN_SECONDS);
          document.getElementById(FIRST_BOX_ID)?.focus();
        },
        onError: (error) => {
          if (isErrorCode(error, SIGNUP_ERROR.resendTooSoon)) {
            cooldown.start(getRetryAfterSeconds(error) ?? RESEND_COOLDOWN_SECONDS);
          }
        },
      },
    );
  }

  return (
    <AuthCard
      eyebrow={['Step 2 of 3', "Verify it's you"]}
      progress={{ current: 2, total: 3 }}
      title={COPY[copyKey].title}
      description={COPY[copyKey].description}
    >
      <p className="mt-4 text-body-lg font-bold break-all text-heading">{state.email}</p>
      {isWrongCode && (
        // Keyed by attempt so a repeated wrong code is announced again.
        <Alert
          key={verify.submittedAt}
          tone="error"
          title="That code is invalid or has expired"
          className="mt-5"
        >
          Try again or request a new registration code.{triesLeft(verify.error)}
        </Alert>
      )}
      {otherError && (
        <SignupErrorAlert key={verify.submittedAt} error={otherError} className="mt-5" />
      )}
      {mode === 'resent' && (
        <Alert tone="success" title="New code sent" className="mt-5">
          Only the most recent code will work.
        </Alert>
      )}
      <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
        <p id={LABEL_ID} className="text-label font-bold text-heading">
          Verification code
        </p>
        <OtpInput
          id={FIRST_BOX_ID}
          value={digits}
          onChange={handleCodeChange}
          labelledBy={LABEL_ID}
          describedBy={HINT_ID}
          hasError={hasCodeError}
        />
        <p id={HINT_ID} className="text-body-sm text-muted">
          Use the latest code. It expires after 10 minutes.
        </p>
        <Button
          type="submit"
          isFullWidth
          disabled={!isComplete}
          isLoading={verify.isPending}
          loadingLabel="Verifying…"
        >
          Verify &amp; continue
        </Button>
      </form>
      <div className="mt-5 flex flex-col gap-5">
        <ResendCode
          secondsLeft={cooldown.secondsLeft}
          isCoolingDown={cooldown.isRunning}
          isPending={resend.isPending}
          onResend={handleResend}
        />
        <Link href={SIGNUP_ROUTES.details} className={TEXT_LINK_CLASSES}>
          Wrong email or number? Go back and edit
        </Link>
        <p className="text-caption text-muted">
          {isTexted && 'Texts can take a minute. '}Check your spam folder for the email.
        </p>
      </div>
    </AuthCard>
  );
}
