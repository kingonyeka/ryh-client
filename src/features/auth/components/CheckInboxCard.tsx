import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { AuthCard } from '@/components/ui/AuthCard';
import { Button } from '@/components/ui/Button';
import { formatShortCountdown } from '@/hooks/useCountdown';

import type { LoginErrorMessage } from '../login-errors';
import { LoginErrorAlert } from './LoginErrorAlert';
import { LOG_IN_CRUMB } from '../constants';

type CheckInboxCardProps = {
  /** Second breadcrumb part after "Log in", e.g. "Sign-in link". */
  eyebrow: string;
  description: string;
  email: string;
  success: { title: string; body: string };
  resendError?: LoginErrorMessage;
  isResendPending: boolean;
  /** Seconds until "Resend link" works again; 0 when it can be pressed. */
  secondsLeft: number;
  onResend: () => void;
  backLink: { href: string; label: string };
};

/** "Check your inbox" after an email link was sent (LI·04 sign-in link, FP·02 reset link). */
export function CheckInboxCard({
  eyebrow,
  description,
  email,
  success,
  resendError,
  isResendPending,
  secondsLeft,
  onResend,
  backLink,
}: CheckInboxCardProps) {
  const isCoolingDown = secondsLeft > 0;

  return (
    <AuthCard
      eyebrow={[LOG_IN_CRUMB, eyebrow]}
      separator="/"
      title="Check your inbox"
      description={description}
      isTall
    >
      <p className="mt-5 text-body-lg font-bold break-all text-heading">{email}</p>
      <Alert tone="success" title={success.title} className="mt-5">
        {success.body}
      </Alert>
      {resendError && <LoginErrorAlert message={resendError} />}
      <Button
        isFullWidth
        disabled={isCoolingDown}
        isLoading={isResendPending}
        loadingLabel="Sending…"
        onClick={onResend}
        className="mt-5 justify-start px-4 md:justify-center"
      >
        Resend link
      </Button>
      <div className="mt-5 flex flex-col items-start gap-4 md:items-center">
        <Link
          href={backLink.href}
          className="rounded-sm text-caption text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <span aria-hidden="true">← </span>
          {backLink.label}
        </Link>
        <p className="text-caption text-muted">
          {isCoolingDown
            ? `Didn't get it? Check spam, or resend in ${formatShortCountdown(secondsLeft)}.`
            : "Didn't get it? Check spam, or resend the link."}
        </p>
      </div>
    </AuthCard>
  );
}
