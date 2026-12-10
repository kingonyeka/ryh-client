'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Button } from '@/components/ui/Button';
import { ClockIcon, KeyIcon, MailIcon, SendIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';
import { getFieldErrors } from '@/lib/api-client';

import { LOGIN_ROUTES } from '../constants';
import { useSendSignInLink } from '../hooks/useSendSignInLink';
import { describeLoginError } from '../login-errors';
import { signInLinkSchema } from '../schemas';
import { BookingLinkCard } from './BookingLinkCard';

/**
 * 51: the booking link expired or was used. It carries no email, so it's asked for, and a normal
 * sign-in link is sent (user, 2026-12-10). "Log in with a password" stands in for "Use a code".
 */
export function BookingLinkExpired() {
  const send = useSendSignInLink();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const serverEmailError = send.isError ? getFieldErrors(send.error).email : undefined;
  const boxError = send.isError && !serverEmailError ? describeLoginError(send.error) : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = signInLinkSchema.safeParse({ email });
    if (!result.success) {
      setEmailError(z.flattenError(result.error).fieldErrors.email?.[0]);
      return;
    }
    send.mutate({ email: result.data.email, rememberMe: true });
  }

  return (
    <BookingLinkCard
      icon={ClockIcon}
      tone="yellow"
      title="This link has expired"
      description="For your security, sign-in links work once and only for a short time. No problem: we'll send you a fresh one."
      footnote="Your booking and details are safe · Links expire to protect your account"
    >
      {send.isSuccess ? (
        <Alert tone="success" title="Check your inbox" className="mt-7">
          We sent a sign-in link to {send.data.email}. It works once and lasts 15 minutes.
        </Alert>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
          {boxError && (
            <Alert tone="error" title={boxError.title}>
              {boxError.body}
            </Alert>
          )}
          <TextField
            label="Your email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="name@example.com"
            leadingIcon={<MailIcon />}
            value={email}
            error={emailError ?? serverEmailError}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError(undefined);
              if (send.isError) send.reset();
            }}
          />
          <Button
            type="submit"
            size="lg"
            isFullWidth
            isLoading={send.isPending}
            loadingLabel="Sending…"
          >
            <SendIcon className="size-5" />
            Send a new link
          </Button>
        </form>
      )}
      <ButtonLink
        href={LOGIN_ROUTES.login}
        variant="secondary"
        size="lg"
        isFullWidth
        className="mt-4"
      >
        <KeyIcon className="size-5" />
        Log in with a password
      </ButtonLink>
      <p className="mt-5 text-caption text-muted">
        Need a hand?{' '}
        <Link href="/contact" className="font-bold text-heading underline">
          Contact us
        </Link>
        .
      </p>
    </BookingLinkCard>
  );
}
