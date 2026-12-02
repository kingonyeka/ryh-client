'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { MailIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';
import { getFieldErrors } from '@/lib/api-client';

import { LOGIN_ROUTES } from '../constants';
import { useLoginState } from '../hooks/useLoginState';
import { useRequestPasswordReset } from '../hooks/useRequestPasswordReset';
import { describeLoginError } from '../login-errors';
import { forgotPasswordSchema } from '../schemas';
import { LoginErrorAlert } from './LoginErrorAlert';

type ForgotPasswordFormProps = {
  /** FP·05 pre-fills the email the expired link was for. */
  initialEmail?: string;
  /** FP·05 says "Send a new reset link". */
  submitLabel?: string;
};

/**
 * FP·01 (and FP·05): the email to send a reset link to. The API answers the same whether or not
 * an account uses it.
 */
export function ForgotPasswordForm({
  initialEmail,
  submitLabel = 'Email me a reset link',
}: ForgotPasswordFormProps) {
  const router = useRouter();
  const { state, update } = useLoginState();
  const reset = useRequestPasswordReset();
  const [email, setEmail] = useState(initialEmail ?? state.resetEmail ?? '');
  const [emailError, setEmailError] = useState<string>();

  // The API's own field check goes under the field; anything else in a box above it.
  const serverEmailError = reset.isError ? getFieldErrors(reset.error).email : undefined;
  const boxError = reset.isError && !serverEmailError ? describeLoginError(reset.error) : undefined;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    setEmailError(undefined);
    if (reset.isError) reset.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setEmailError(z.flattenError(result.error).fieldErrors.email?.[0]);
      const field = event.currentTarget.elements.namedItem('email');
      // istanbul ignore else -- the named field is always an input; the check satisfies the DOM types.
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }
    reset.mutate(result.data, {
      onSuccess: (response) => {
        update({ resetEmail: response.email, resetResendAvailableAt: response.resendAvailableAt });
        router.push(LOGIN_ROUTES.resetLinkSent);
      },
    });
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
        onChange={handleChange}
        required
        className="mt-5"
      />
      <Button
        type="submit"
        isFullWidth
        isLoading={reset.isPending}
        loadingLabel="Sending…"
        className="mt-5 justify-start px-4 md:justify-center"
      >
        {submitLabel}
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
