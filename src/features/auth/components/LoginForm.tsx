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
import { useToast } from '@/components/ui/ToastProvider';
import { getFieldErrors } from '@/lib/api-client';
import type { SessionResponse } from '@/lib/auth';
import { getFirstName } from '@/lib/names';
import { cn } from '@/lib/utils';

import { HOME_ROUTE, LOGIN_ROUTES, SIGNUP_ROUTE } from '../constants';
import { useLogin } from '../hooks/useLogin';
import { describeLoginError } from '../login-errors';
import { loginSchema, signInLinkSchema, type LoginValues } from '../schemas';
import { LoginErrorAlert } from './LoginErrorAlert';

type FieldName = 'email' | 'password';
type FieldErrors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first invalid field.
const FIELD_NAMES: readonly FieldName[] = ['email', 'password'];

function focusFirstInvalid(form: HTMLFormElement | null, errors: FieldErrors) {
  const firstInvalid = FIELD_NAMES.find((name) => errors[name]);
  const field = firstInvalid && form?.elements.namedItem(firstInvalid);
  if (field instanceof HTMLInputElement) field.focus();
}

// LI·02 puts the field message's text 24px under the field (20px gap + line height; sign-up uses 8px).
const FIELD_ERROR_CLASSES = 'mt-5';

const LINK_CLASSES =
  'rounded-sm font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/**
 * LI·01–03: social buttons, email + password, or a sign-in link by email. Validates on submit,
 * then logs in; API errors show above the social buttons as drawn.
 */
export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const login = useLogin();
  const [values, setValues] = useState<LoginValues>({
    email: '',
    password: '',
    // Drawn ticked in LI·01.
    rememberMe: true,
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  // The API's own field checks (validation_failed) go under each field; other errors in a box.
  const serverFieldErrors: FieldErrors = login.isError ? getFieldErrors(login.error) : {};
  const hasServerFieldErrors = FIELD_NAMES.some((name) => serverFieldErrors[name]);
  const loginError =
    login.isError && !hasServerFieldErrors ? describeLoginError(login.error) : undefined;
  const emailError = errors.email ?? serverFieldErrors.email;
  const passwordError = errors.password ?? serverFieldErrors.password ?? loginError?.passwordError;

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
      // Editing answers the error, so the box and field messages from the API go away.
      if (login.isError) login.reset();
    };
  }

  function handleRememberMeChange(event: ChangeEvent<HTMLInputElement>) {
    setValues((previous) => ({ ...previous, rememberMe: event.target.checked }));
  }

  function handleLoggedIn(session: SessionResponse) {
    toast.show({
      title: `Welcome back, ${getFirstName(session.user.fullName)}`,
      description: "You're logged in.",
    });
    router.push(HOME_ROUTE);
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
    login.reset();
    // TODO(slice 3): POST /auth/magic-link with result.data, then go to LOGIN_ROUTES.linkSent.
  }

  return (
    <>
      {loginError && <LoginErrorAlert message={loginError} />}
      <SocialButtons verb="Continue" />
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
          // Drawn 56px tall on mobile (as on sign-up), 48px from 768px.
          inputClassName="h-14 md:h-12"
          value={values.password}
          error={passwordError}
          errorClassName={FIELD_ERROR_CLASSES}
          onChange={handleChange('password')}
          required
          className="mt-5"
        />
        <div className="mt-8 flex items-center justify-between gap-4">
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
          className="mt-7 justify-start px-4 md:justify-center"
        >
          Log in
        </Button>
        {loginError?.canCreateAccount && (
          <ButtonLink
            href={SIGNUP_ROUTE}
            variant="secondary"
            isFullWidth
            className="mt-5 text-label"
          >
            Create an account
          </ButtonLink>
        )}
        <p className="mt-5 text-caption text-muted md:text-center">or skip the password</p>
        <Button
          variant="secondary"
          isFullWidth
          className="mt-5 text-label"
          onClick={handleSignInLink}
        >
          Email me a sign-in link
        </Button>
        {/* LI·02 and LI·03 drop this line while an error is showing. */}
        {!loginError && (
          <p className="mt-5 text-caption text-muted md:text-center">
            No password needed. We&apos;ll email you a secure one-time link.
          </p>
        )}
      </form>
    </>
  );
}
