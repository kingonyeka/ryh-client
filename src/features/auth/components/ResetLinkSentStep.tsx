'use client';

import { LOGIN_ROUTES } from '../constants';
import { useRequiredLoginState } from '../hooks/useLoginState';
import { useRequestPasswordReset } from '../hooks/useRequestPasswordReset';
import { isResendErrorShown, useResendCountdown } from '../hooks/useResendCountdown';
import { describeLoginError } from '../login-errors';
import { CheckInboxCard } from './CheckInboxCard';

/**
 * FP·02: says a link was sent "if an account uses this email" (the API never reveals which).
 * Without the email from FP·01 (a refresh or direct visit) it goes back to the form.
 */
export function ResetLinkSentStep() {
  const { state, update } = useRequiredLoginState(
    ['resetEmail', 'resetResendAvailableAt'],
    LOGIN_ROUTES.forgotPassword,
  );
  const resend = useRequestPasswordReset();
  const { secondsLeft, restartIfTooSoon } = useResendCountdown(state.resetResendAvailableAt);
  const showsError = resend.isError && isResendErrorShown(resend.error);

  function handleResend() {
    resend.mutate(
      { email: state.resetEmail },
      {
        onSuccess: ({ email, resendAvailableAt }) =>
          update({ resetEmail: email, resetResendAvailableAt: resendAvailableAt }),
        onError: restartIfTooSoon,
      },
    );
  }

  return (
    <CheckInboxCard
      eyebrow="Reset password"
      description="If an account uses this email, we've sent a reset link to:"
      email={state.resetEmail}
      success={{ title: 'Reset link sent', body: 'It expires in 30 minutes.' }}
      resendError={showsError ? describeLoginError(resend.error) : undefined}
      isResendPending={resend.isPending}
      secondsLeft={secondsLeft}
      onResend={handleResend}
      backLink={{ href: LOGIN_ROUTES.login, label: 'Back to log in' }}
    />
  );
}
