'use client';

import type { ReactNode } from 'react';

import { AuthCard } from '@/components/ui/AuthCard';
import { Button } from '@/components/ui/Button';

import { useResetCheck } from '../hooks/useResetCheck';
import { useResetPassword } from '../hooks/useResetPassword';
import { describeLoginError } from '../login-errors';
import { getResetLinkProblem, type ResetLinkProblem } from '../reset-link';
import { LoginErrorAlert } from './LoginErrorAlert';
import { NewPasswordForm } from './NewPasswordForm';
import { PasswordUpdated } from './PasswordUpdated';
import { ResetLinkExpired } from './ResetLinkExpired';
import { LOG_IN_CRUMB } from '../constants';

const NO_TOKEN: ResetLinkProblem = { kind: 'invalid' };

function ResetStatusCard({ children }: { children: ReactNode }) {
  return (
    <AuthCard
      eyebrow={[LOG_IN_CRUMB, 'Reset password']}
      separator="/"
      title="Reset your password"
      isTall
    >
      {children}
    </AuthCard>
  );
}

/**
 * The page the emailed reset link opens. Checks the link, then shows FP·04 (choose a password),
 * FP·05 (expired or not valid) or, after the update, FP·06 (password updated).
 */
export function ResetPassword({ token }: { token?: string }) {
  const check = useResetCheck(token);
  const reset = useResetPassword();

  // No token in the URL: nothing to check, the link can't be used.
  if (!token) return <ResetLinkExpired problem={NO_TOKEN} />;

  // A link can turn out expired either when the page opens or when the password is sent.
  const linkProblem = getResetLinkProblem(check.error) ?? getResetLinkProblem(reset.error);

  if (linkProblem) return <ResetLinkExpired problem={linkProblem} />;

  if (check.isPending) {
    return (
      <ResetStatusCard>
        <p role="status" className="mt-4 text-base text-muted">
          Checking your link…
        </p>
      </ResetStatusCard>
    );
  }

  if (check.isError) {
    return (
      <ResetStatusCard>
        <LoginErrorAlert message={describeLoginError(check.error)} />
        <Button
          isFullWidth
          onClick={() => check.refetch()}
          className="mt-5 justify-start px-4 md:justify-center"
        >
          Try again
        </Button>
      </ResetStatusCard>
    );
  }

  // The password can only be sent from the form below, so the check has answered by now.
  if (reset.isSuccess) return <PasswordUpdated email={check.data.email} />;

  return (
    <NewPasswordForm
      email={check.data.email}
      isPending={reset.isPending}
      error={reset.isError ? reset.error : undefined}
      onSubmit={(password) => reset.mutate({ token, password })}
      onEdit={() => reset.reset()}
    />
  );
}
