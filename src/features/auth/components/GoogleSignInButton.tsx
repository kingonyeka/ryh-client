'use client';

import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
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
// If Google's frame never reports it has loaded, stop shimmering after this long anyway.
const RENDER_FALLBACK_MS = 3000;
const UNAVAILABLE = {
  title: 'Google sign-in isn’t available right now',
  body: 'Please use your email instead.',
};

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
  const [hasScriptFailed, setHasScriptFailed] = useState(false);
  // Google draws its button in an iframe some time after renderButton; until then it shimmers.
  const [isButtonShown, setIsButtonShown] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const show = () => setIsButtonShown(true);
    const watch = () => {
      const frame = slot.querySelector('iframe');
      if (!frame) return false;
      frame.addEventListener('load', show, { once: true });
      fallback = setTimeout(show, RENDER_FALLBACK_MS);
      return true;
    };
    if (watch()) return () => clearTimeout(fallback);
    const observer = new MutationObserver(() => {
      if (watch()) observer.disconnect();
    });
    observer.observe(slot, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      clearTimeout(fallback);
    };
  }, []);

  const handleSignedIn = useCallback(
    (session: GoogleSessionResponse) => {
      // Home greets new members with the product tour instead.
      const isTourNext = !next && session.user.tour?.completedAt === null;
      if (!isTourNext)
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
      // Google has no "keep me logged in" box. Remember the member, as email log-in does by
      // default: without it the session ends whenever the browser closes.
      callback: ({ credential }) =>
        mutate({ idToken: credential, rememberMe: true }, { onSuccess: handleSignedIn }),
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

  if (hasScriptFailed) {
    return (
      <Alert tone="info" title={UNAVAILABLE.title}>
        {UNAVAILABLE.body}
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
        onError={() => setHasScriptFailed(true)}
      />
      <div className="relative">
        <div
          ref={slotRef}
          aria-busy={signIn.isPending || undefined}
          className="flex h-12 items-center justify-center"
        />
        {!isButtonShown && (
          <div
            role="status"
            aria-label="Loading Google sign-in"
            className="absolute inset-0 flex items-center"
          >
            <Skeleton className="mx-auto h-11 w-full max-w-100" />
          </div>
        )}
      </div>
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
