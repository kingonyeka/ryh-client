'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { Alert } from '@/components/ui/Alert';
import { AuthCard } from '@/components/ui/AuthCard';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { formatShortCountdown, secondsUntil, useCountdown } from '@/hooks/useCountdown';
import { ApiError, getErrorCode } from '@/lib/api-client';

import { LINK_RESEND_WAIT_SECONDS, LOGIN_ROUTES } from '../constants';
import { useRequiredLoginState } from '../hooks/useLoginState';
import { useSendSignInLink } from '../hooks/useSendSignInLink';
import { describeLoginError, LOGIN_ERROR } from '../login-errors';
import { linkSentToast } from '../sign-in-link';
import { LoginErrorAlert } from './LoginErrorAlert';

function retryAfter(error: unknown) {
  return error instanceof ApiError ? error.problem.retryAfterSeconds : undefined;
}

/** LI·04: the link went to this email; resend it after a short wait, or go back to log in. */
export function LinkSentStep() {
  const { state, update } = useRequiredLoginState(['email', 'resendAvailableAt']);
  const toast = useToast();
  const resend = useSendSignInLink();
  const { secondsLeft, isRunning, start } = useCountdown(LINK_RESEND_WAIT_SECONDS);
  // "Too soon" only restarts the countdown; anything else shows the error box.
  const isTooSoon = getErrorCode(resend.error) === LOGIN_ERROR.resendTooSoon;
  const resendError = resend.isError && !isTooSoon ? describeLoginError(resend.error) : undefined;

  // The wait comes from the server's time; read the clock after render, not during it.
  useEffect(() => {
    start(secondsUntil(state.resendAvailableAt) ?? LINK_RESEND_WAIT_SECONDS);
  }, [state.resendAvailableAt, start]);

  function handleResend() {
    resend.mutate(
      { email: state.email, rememberMe: state.rememberMe ?? false },
      {
        onSuccess: (response) => {
          update(response);
          toast.show(linkSentToast(response));
        },
        onError: (error) => {
          if (getErrorCode(error) === LOGIN_ERROR.resendTooSoon) {
            start(retryAfter(error) ?? LINK_RESEND_WAIT_SECONDS);
          }
        },
      },
    );
  }

  return (
    <AuthCard
      eyebrow={['Log in', 'Sign-in link']}
      separator="/"
      title="Check your inbox"
      description="We emailed a secure sign-in link to:"
      isTall
    >
      <p className="mt-5 text-body-lg font-bold break-all text-heading">{state.email}</p>
      <Alert tone="success" title="Sign-in link sent" className="mt-5">
        It works once and expires in 15 minutes.
      </Alert>
      {resendError && <LoginErrorAlert message={resendError} />}
      <Button
        isFullWidth
        disabled={isRunning}
        isLoading={resend.isPending}
        loadingLabel="Sending…"
        onClick={handleResend}
        className="mt-5 justify-start px-4 md:justify-center"
      >
        Resend link
      </Button>
      <div className="mt-5 flex flex-col items-start gap-4 md:items-center">
        <Link
          href={LOGIN_ROUTES.login}
          className="rounded-sm text-caption text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <span aria-hidden="true">← </span>Use my password instead
        </Link>
        <p className="text-caption text-muted">
          {isRunning
            ? `Didn't get it? Check spam, or resend in ${formatShortCountdown(secondsLeft)}.`
            : "Didn't get it? Check spam, or resend the link."}
        </p>
      </div>
    </AuthCard>
  );
}
