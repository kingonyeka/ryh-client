'use client';

import { useToast } from '@/components/ui/ToastProvider';

import { LOGIN_ROUTES } from '../constants';
import { useRequiredLoginState } from '../hooks/useLoginState';
import { isResendErrorShown, useResendCountdown } from '../hooks/useResendCountdown';
import { useSendSignInLink } from '../hooks/useSendSignInLink';
import { describeLoginError } from '../login-errors';
import { linkSentToast } from '../sign-in-link';
import { CheckInboxCard } from './CheckInboxCard';

/** LI·04: the link went to this email; resend it after a short wait, or go back to log in. */
export function LinkSentStep() {
  const { state, update } = useRequiredLoginState(['email', 'resendAvailableAt']);
  const toast = useToast();
  const resend = useSendSignInLink();
  const { secondsLeft, restartIfTooSoon } = useResendCountdown(state.resendAvailableAt);
  const showsError = resend.isError && isResendErrorShown(resend.error);

  function handleResend() {
    resend.mutate(
      { email: state.email, rememberMe: state.rememberMe ?? false },
      {
        onSuccess: (response) => {
          update(response);
          toast.show(linkSentToast(response));
        },
        onError: restartIfTooSoon,
      },
    );
  }

  return (
    <CheckInboxCard
      eyebrow="Sign-in link"
      description="We emailed a secure sign-in link to:"
      email={state.email}
      success={{ title: 'Sign-in link sent', body: 'It works once and expires in 15 minutes.' }}
      resendError={showsError ? describeLoginError(resend.error) : undefined}
      isResendPending={resend.isPending}
      secondsLeft={secondsLeft}
      onResend={handleResend}
      backLink={{ href: LOGIN_ROUTES.login, label: 'Use my password instead' }}
    />
  );
}
