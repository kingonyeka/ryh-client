'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Checkbox } from '@/components/ui/Checkbox';
import { MailIcon } from '@/components/ui/icons';
import { PasswordField } from '@/components/ui/PasswordField';
import { SocialButtons } from '@/components/ui/SocialButtons';
import { TextField } from '@/components/ui/TextField';
import { env } from '@/env';
import { useToast } from '@/components/ui/ToastProvider';
import { useNextPath } from '@/hooks/useNextPath';
import { getFieldErrors } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';
import { withNext } from '@/lib/next-path';
import { cn } from '@/lib/utils';

import { HOME_ROUTE, LOGIN_ROUTES, SIGNUP_ROUTE } from '../constants';
import { useLoginRequests } from '../hooks/useLoginRequests';
import { useLoginState } from '../hooks/useLoginState';
import { FIELD_NAMES, focusFirstInvalid, type FieldErrors, type FieldName } from '../login-fields';
import { describeLoginError } from '../login-errors';
import { loginSchema, signInLinkSchema, type LoginValues } from '../schemas';
import { linkSentToast } from '../sign-in-link';
import type { SignInLinkResponse } from '../types';
import { welcomeBackToast } from '../welcome-toast';
import { GoogleSignInButton } from './GoogleSignInButton';
import { LoginErrorAlert } from './LoginErrorAlert';
import { SignInLinkOption } from './SignInLinkOption';

// LI·02 puts the field message's text 24px under the field: a 20px gap plus line height.
// Sign-up uses 8px.
const FIELD_ERROR_CLASSES = 'mt-5';

const LINK_CLASSES =
  'rounded-sm font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/**
 * LI·01–03: social buttons, email + password, or a sign-in link by email. Validates on submit,
 * then logs in; API errors show above the social buttons as drawn.
 */
export function LoginForm() {
  const router = useRouter();
  const next = useNextPath();
  const toast = useToast();
  const { update } = useLoginState();
  const { login, signInLink, error: requestError, clearErrors } = useLoginRequests();
  const [values, setValues] = useState<LoginValues>({
    email: '',
    password: '',
    // Drawn ticked in LI·01.
    rememberMe: true,
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  // The API's own field checks (validation_failed) go under each field; other errors in a box.
  const serverFieldErrors: FieldErrors = requestError ? getFieldErrors(requestError) : {};
  const hasServerFieldErrors = FIELD_NAMES.some((name) => serverFieldErrors[name]);
  const loginError =
    requestError && !hasServerFieldErrors ? describeLoginError(requestError) : undefined;
  const emailError = errors.email ?? serverFieldErrors.email;
  const passwordError = errors.password ?? serverFieldErrors.password ?? loginError?.passwordError;

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
      // Editing answers the error, so the box and field messages from the API go away.
      clearErrors();
    };
  }

  function handleRememberMeChange(event: ChangeEvent<HTMLInputElement>) {
    setValues((previous) => ({ ...previous, rememberMe: event.target.checked }));
  }

  function handleLoggedIn(session: SessionResponse) {
    toast.show(welcomeBackToast(session.user));
    router.push(next ?? HOME_ROUTE);
  }

  function handleLinkSent(response: SignInLinkResponse) {
    update({ ...response, rememberMe: values.rememberMe });
    toast.show(linkSentToast(response));
    router.push(LOGIN_ROUTES.linkSent);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = loginSchema.safeParse(values);
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      const nextErrors = { email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] };
      setErrors(nextErrors);
      focusFirstInvalid(event.currentTarget, nextErrors);
      return;
    }
    setErrors({});
    clearErrors();
    login.mutate(result.data, { onSuccess: handleLoggedIn });
  }

  function handleSignInLink(event: MouseEvent<HTMLButtonElement>) {
    const result = signInLinkSchema.safeParse({ email: values.email });
    if (!result.success) {
      const nextErrors = { email: z.flattenError(result.error).fieldErrors.email?.[0] };
      setErrors(nextErrors);
      focusFirstInvalid(event.currentTarget.form, nextErrors);
      return;
    }
    // The password is not needed for a link, so errors about it no longer apply.
    setErrors({});
    clearErrors();
    signInLink.mutate(
      { email: result.data.email, rememberMe: values.rememberMe },
      { onSuccess: handleLinkSent },
    );
  }

  return (
    <>
      {loginError && <LoginErrorAlert message={loginError} />}
      <SocialButtons
        verb="Continue"
        google={
          env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
            <GoogleSignInButton clientId={env.NEXT_PUBLIC_GOOGLE_CLIENT_ID} verb="Continue" />
          ) : undefined
        }
      />
      <form noValidate onSubmit={handleSubmit} className="flex flex-col">
        <p className="mt-5 text-left text-body-sm text-muted md:text-center">
          or log in with email
        </p>
        <TextField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="name@example.com"
          leadingIcon={<MailIcon />}
          value={values.email}
          error={emailError}
          errorClassName={FIELD_ERROR_CLASSES}
          onChange={handleChange('email')}
          required
          className="mt-5"
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Password"
          // Drawn 56px tall on mobile (as on sign-up), 48px from 768px.
          inputClassName="h-14 md:h-12"
          value={values.password}
          error={passwordError}
          errorClassName={FIELD_ERROR_CLASSES}
          onChange={handleChange('password')}
          required
          className="mt-5"
        />
        <div className="mt-8 flex items-center justify-between gap-4 short:mt-5">
          <Checkbox
            name="rememberMe"
            label="Keep me logged in"
            checked={values.rememberMe}
            onChange={handleRememberMeChange}
          />
          <Link
            href={LOGIN_ROUTES.forgotPassword}
            className={cn(LINK_CLASSES, 'text-label text-primary')}
          >
            Forgot password?
          </Link>
        </div>
        <Button
          type="submit"
          isFullWidth
          isLoading={login.isPending}
          loadingLabel="Logging in…"
          className="mt-7 short:mt-5"
        >
          Log in
        </Button>
        {loginError?.canCreateAccount && (
          <ButtonLink
            href={withNext(SIGNUP_ROUTE, next)}
            variant="secondary"
            isFullWidth
            className="mt-5 text-label"
          >
            Create an account
          </ButtonLink>
        )}
        <SignInLinkOption
          isPending={signInLink.isPending}
          isExplainerShown={!loginError}
          onRequest={handleSignInLink}
        />
      </form>
    </>
  );
}
