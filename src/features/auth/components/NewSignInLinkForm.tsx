'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { MailIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/ToastProvider';
import { getFieldErrors } from '@/lib/api-client';

import { LOGIN_ROUTES } from '../constants';
import { useLoginState } from '../hooks/useLoginState';
import { useSendSignInLink } from '../hooks/useSendSignInLink';
import { describeLoginError } from '../login-errors';
import { signInLinkSchema } from '../schemas';
import { linkSentToast } from '../sign-in-link';
import { LoginErrorAlert } from './LoginErrorAlert';

/**
 * Sends a fresh sign-in link from the page an old one landed on, then shows "Check your inbox"
 * (LI·04) as log in does. The old link doesn't say which email it was for, so it's asked again.
 */
export function NewSignInLinkForm() {
  const router = useRouter();
  const toast = useToast();
  const { update } = useLoginState();
  const signInLink = useSendSignInLink();
  const [email, setEmail] = useState('');
  // Ticked by default, as on log in (LI·01).
  const [rememberMe, setRememberMe] = useState(true);
  const [emailError, setEmailError] = useState<string>();

  // The API's own field check goes under the field; anything else in a box above it.
  const serverEmailError = signInLink.isError ? getFieldErrors(signInLink.error).email : undefined;
  const boxError =
    signInLink.isError && !serverEmailError ? describeLoginError(signInLink.error) : undefined;

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    setEmailError(undefined);
    if (signInLink.isError) signInLink.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = signInLinkSchema.safeParse({ email });
    if (!result.success) {
      setEmailError(z.flattenError(result.error).fieldErrors.email?.[0]);
      const field = event.currentTarget.elements.namedItem('email');
      // istanbul ignore else -- the named field is always an input; the check satisfies the DOM types.
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }
    signInLink.mutate(
      { email: result.data.email, rememberMe },
      {
        onSuccess: (response) => {
          update({ ...response, rememberMe });
          toast.show(linkSentToast(response));
          router.push(LOGIN_ROUTES.linkSent);
        },
      },
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col">
      {boxError && <LoginErrorAlert message={boxError} />}
      <TextField
        label="Email address"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="name@example.com"
        leadingIcon={<MailIcon />}
        value={email}
        error={emailError ?? serverEmailError}
        onChange={handleEmailChange}
        required
        className="mt-5"
      />
      <Checkbox
        name="rememberMe"
        label="Keep me logged in"
        checked={rememberMe}
        onChange={(event) => setRememberMe(event.target.checked)}
        className="mt-5"
      />
      <Button
        type="submit"
        isFullWidth
        isLoading={signInLink.isPending}
        loadingLabel="Sending…"
        className="mt-5 justify-start px-4 md:justify-center"
      >
        Email me a new link
      </Button>
      <Link
        href={LOGIN_ROUTES.login}
        className="mt-5 self-start rounded-sm text-caption text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:self-center"
      >
        <span aria-hidden="true">← </span>Back to log in
      </Link>
    </form>
  );
}
