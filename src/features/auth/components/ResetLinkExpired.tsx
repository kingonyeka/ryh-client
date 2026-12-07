'use client';

import { Alert } from '@/components/ui/Alert';
import { AuthCard } from '@/components/ui/AuthCard';

import { describeLinkTimes, type ResetLinkProblem } from '../reset-link';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { LOG_IN_CRUMB } from '../constants';

type ResetLinkExpiredProps = {
  problem: ResetLinkProblem;
};

/**
 * FP·05: the link expired (with when it was sent and when it stopped working), or it was never
 * valid (same layout, no times). Either way, send a new one from here.
 */
export function ResetLinkExpired({ problem }: ResetLinkExpiredProps) {
  const isExpired = problem.kind === 'expired';
  // Only shown after the link check answers in the browser, so local times are safe to format
  // during render (the server never renders this with times).
  const times = isExpired ? describeLinkTimes(problem.sentAt, problem.expiredAt) : undefined;

  return (
    <AuthCard
      eyebrow={[LOG_IN_CRUMB, 'Reset password']}
      separator="/"
      title={isExpired ? 'This link has expired' : "This reset link isn't valid"}
      description="Reset links work once and last 30 minutes. Send yourself a new one."
      isTall
    >
      {isExpired && (
        <Alert tone="error" title="Reset link expired" className="mt-5">
          {times}
        </Alert>
      )}
      <ForgotPasswordForm
        initialEmail={isExpired ? problem.email : undefined}
        submitLabel="Send a new reset link"
      />
    </AuthCard>
  );
}
