'use client';

import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/ToastProvider';
import { useNextPath } from '@/hooks/useNextPath';

import { HOME_ROUTE } from '../constants';
import { describeGoogleError, isGoogleSwitchedOff } from '../google-errors';
import { useGoogleSignIn } from '../hooks/useGoogleSignIn';
import type { GoogleSessionResponse } from '../types';
import { welcomeBackToast } from '../welcome-toast';

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
// Google's button is at most 400px wide; it fills its grid cell up to that.
const MAX_BUTTON_WIDTH = 400;

type GoogleSignInButtonProps = {
  clientId: string;
  /** "Sign up" on sign-up, "Continue" on log in: picks Google's button wording. */
  verb: 'Sign up' | 'Continue';
};

/**
 * Google's own sign-in button (user: the standard rendered button, not our drawing). Google
 * gives an ID token; POST /auth/google turns it into our session. New accounts get a welcome,
 * existing ones a welcome back; both land on home.
 */
export function GoogleSignInButton({ clientId, verb }: GoogleSignInButtonProps) {
  const router = useRouter();
  const next = useNextPath();
  const toast = useToast();
  const signIn = useGoogleSignIn();
  const slotRef = useRef<HTMLDivElement>(null);
  const [isScriptReady, setIsScriptReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.google),
  );

  const handleSignedIn = useCallback(
    (session: GoogleSessionResponse) => {
      toast.show(
        session.isNewUser
          ? {
              title: `Welcome to Reclaim, ${session.user.firstName}`,
              description: 'Your account is ready. Start with the free assessment.',
            }
          : welcomeBackToast(session.user),
      );
      router.push(next ?? HOME_ROUTE);
    },
    [next, router, toast],
  );

  const { mutate } = signIn;
  useEffect(() => {
    const slot = slotRef.current;
    const identity = window.google?.accounts.id;
    if (!isScriptReady || !slot || !identity) return;

    identity.initialize({
      client_id: clientId,
      ux_mode: 'popup',
      context: verb === 'Sign up' ? 'signup' : 'signin',
      callback: ({ credential }) =>
        mutate({ idToken: credential, rememberMe: false }, { onSuccess: handleSignedIn }),
    });
    identity.renderButton(slot, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      shape: 'rectangular',
      text: verb === 'Sign up' ? 'signup_with' : 'continue_with',
      logo_alignment: 'center',
      width: Math.min(slot.offsetWidth || MAX_BUTTON_WIDTH, MAX_BUTTON_WIDTH),
    });
  }, [clientId, handleSignedIn, isScriptReady, mutate, verb]);

  if (signIn.isError && isGoogleSwitchedOff(signIn.error)) {
    const message = describeGoogleError(signIn.error);
    return (
      <Alert tone="info" title={message.title}>
        {message.body}
      </Alert>
    );
  }

  const failure = signIn.isError ? describeGoogleError(signIn.error) : null;

  return (
    <div className="flex flex-col gap-3">
      <Script
        src={GOOGLE_SCRIPT}
        strategy="afterInteractive"
        onReady={() => setIsScriptReady(true)}
      />
      <div
        ref={slotRef}
        aria-busy={signIn.isPending || undefined}
        className="flex h-12 items-center justify-center"
      />
      {signIn.isPending && (
        <p role="status" className="text-caption text-muted">
          Signing you in with Google…
        </p>
      )}
      {failure && (
        <Alert tone="error" title={failure.title}>
          {failure.body}
        </Alert>
      )}
    </div>
  );
}
