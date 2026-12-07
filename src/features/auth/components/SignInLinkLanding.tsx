'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';

import { AuthCard } from '@/components/ui/AuthCard';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorCode } from '@/lib/api-client';

import { HOME_ROUTE, LOG_IN_CRUMB } from '../constants';
import { useVerifySignInLink } from '../hooks/useVerifySignInLink';
import { describeLoginError, LOGIN_ERROR } from '../login-errors';
import { welcomeBackToast } from '../welcome-toast';
import { LoginErrorAlert } from './LoginErrorAlert';
import { NewSignInLinkForm } from './NewSignInLinkForm';

const EYEBROW = [LOG_IN_CRUMB, 'Sign-in link'] as const;

function SigningInCard({ children }: { children: ReactNode }) {
  return (
    <AuthCard eyebrow={EYEBROW} separator="/" title="Signing you in" isTall>
      {children}
    </AuthCard>
  );
}

/** The link can't be used (expired, used, replaced or missing): send a new one from here. */
function SignInLinkExpired() {
  return (
    <AuthCard
      eyebrow={EYEBROW}
      separator="/"
      title="This sign-in link has expired"
      description="Sign-in links work once and last 15 minutes. Send yourself a new one."
      isTall
    >
      <NewSignInLinkForm />
    </AuthCard>
  );
}

/**
 * The page the emailed sign-in link opens (/auth/sign-in-link?token=…). Signs in with the token,
 * then goes home with the welcome-back toast. No design yet: built from the reset-link screens.
 */
export function SignInLinkLanding({ token }: { token?: string }) {
  const router = useRouter();
  const toast = useToast();
  const verify = useVerifySignInLink(token);
  const hasWelcomed = useRef(false);
  const session = verify.data;

  useEffect(() => {
    // Once only, even when React runs effects twice in development.
    if (!session || hasWelcomed.current) return;
    hasWelcomed.current = true;
    toast.show(welcomeBackToast(session.user));
    router.replace(HOME_ROUTE);
  }, [session, toast, router]);

  if (!token || getErrorCode(verify.error) === LOGIN_ERROR.linkInvalidOrExpired) {
    return <SignInLinkExpired />;
  }

  if (verify.isError) {
    return (
      <SigningInCard>
        <LoginErrorAlert message={describeLoginError(verify.error)} />
        <Button
          isFullWidth
          onClick={() => verify.refetch()}
          className="mt-5 justify-start px-4 md:justify-center"
        >
          Try again
        </Button>
      </SigningInCard>
    );
  }

  // Waiting for the API, or signed in and on the way home.
  return (
    <SigningInCard>
      <p role="status" className="mt-4 text-base text-muted">
        {session ? 'Signed in. Taking you to your dashboard…' : 'Checking your link…'}
      </p>
    </SigningInCard>
  );
}
