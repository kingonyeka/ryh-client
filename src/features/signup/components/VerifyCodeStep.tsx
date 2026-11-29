'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';

import { isInvalidCodeError } from '../api';
import { RESEND_COOLDOWN_SECONDS, SIGNUP_ROUTES } from '../constants';
import { useCountdown } from '../hooks/useCountdown';
import { useRequiredSignupState } from '../hooks/useRequiredSignupState';
import { useResendCode } from '../hooks/useResendCode';
import { useVerifyCode } from '../hooks/useVerifyCode';
import { CODE_LENGTH, codeSchema } from '../schemas';
import { ResendCode } from './ResendCode';
import { SignupCard } from './SignupCard';

type Mode = 'entering' | 'invalid' | 'resent';

// SU·02 (entering), SU·03 (invalid) and SU·04 (resent) share this screen.
const COPY: Record<Mode, { title: string; description: string }> = {
  entering: { title: 'Enter your code', description: 'We sent a 6-digit code to your email' },
  invalid: {
    title: "Let's try that again",
    description:
      "That code didn't work. It may be mistyped or more than 10 minutes old. We sent it to:",
  },
  resent: {
    title: 'A new code is on its way',
    description: 'We sent a new code by text and email to:',
  },
};

const EMPTY_CODE: readonly string[] = Array.from({ length: CODE_LENGTH }, () => '');
const LABEL_ID = 'verification-code-label';
const HINT_ID = 'verification-code-hint';
const FIRST_BOX_ID = 'verification-code';

const TEXT_LINK_CLASSES =
  'self-start rounded-sm text-label font-bold text-ink-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500';

export function VerifyCodeStep() {
  const router = useRouter();
  const { state, update } = useRequiredSignupState(['registrationId', 'email']);
  const verify = useVerifyCode();
  const resend = useResendCode();
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const [digits, setDigits] = useState<readonly string[]>(EMPTY_CODE);
  const [mode, setMode] = useState<Mode>('entering');
  const [hasCodeError, setHasCodeError] = useState(false);

  const code = digits.join('');
  const isComplete = codeSchema.safeParse(code).success;
  const hasNetworkError = (verify.isError && !isInvalidCodeError(verify.error)) || resend.isError;

  function handleCodeChange(next: string[]) {
    setDigits(next);
    setHasCodeError(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isComplete) return;
    resend.reset();
    verify.mutate(
      { registrationId: state.registrationId, code },
      {
        onSuccess: ({ verificationToken }) => {
          update({ verificationToken });
          router.push(SIGNUP_ROUTES.password);
        },
        onError: (error) => {
          if (!isInvalidCodeError(error)) return;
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
        onSuccess: () => {
          setMode('resent');
          setDigits(EMPTY_CODE);
          setHasCodeError(false);
          cooldown.start();
          document.getElementById(FIRST_BOX_ID)?.focus();
        },
      },
    );
  }

  return (
    <SignupCard
      eyebrow={['Step 2 of 3', "Verify it's you"]}
      title={COPY[mode].title}
      description={COPY[mode].description}
    >
      <p className="mt-4 text-body-lg font-bold break-all text-ink-600">{state.email}</p>
      {mode === 'invalid' && (
        // Keyed by attempt so a repeated wrong code is announced again.
        <Alert
          key={verify.submittedAt}
          tone="error"
          title="That code is invalid or has expired"
          className="mt-5"
        >
          Try again or request a new registration code.
        </Alert>
      )}
      {mode === 'resent' && (
        <Alert tone="success" title="New code sent" className="mt-5">
          Only the most recent code will work.
        </Alert>
      )}
      <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
        <p id={LABEL_ID} className="text-label font-bold text-ink-600">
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
        <p id={HINT_ID} className="text-body-sm text-slate-600">
          Use the latest code. It expires after 10 minutes.
        </p>
        {hasNetworkError && (
          <Alert tone="error" title="Something went wrong">
            Please check your connection and try again.
          </Alert>
        )}
        <Button
          type="submit"
          isFullWidth
          disabled={!isComplete}
          isLoading={verify.isPending}
          loadingLabel="Verifying…"
          className="justify-start px-4 lg:justify-center"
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
        <p className="text-caption text-slate-600">
          Texts can take a minute. Check your spam folder for the email.
        </p>
      </div>
    </SignupCard>
  );
}
