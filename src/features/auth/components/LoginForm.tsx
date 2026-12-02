'use client';

import Link from 'next/link';
import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { MailIcon } from '@/components/ui/icons';
import { PasswordField } from '@/components/ui/PasswordField';
import { TextField } from '@/components/ui/TextField';
import { cn } from '@/lib/utils';

import { LOGIN_ROUTES } from '../constants';
import { loginSchema, signInLinkSchema, type LoginValues } from '../schemas';

type FieldName = 'email' | 'password';
type FieldErrors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first invalid field.
const FIELD_NAMES: readonly FieldName[] = ['email', 'password'];

function focusFirstInvalid(form: HTMLFormElement | null, errors: FieldErrors) {
  const firstInvalid = FIELD_NAMES.find((name) => errors[name]);
  const field = firstInvalid && form?.elements.namedItem(firstInvalid);
  if (field instanceof HTMLInputElement) field.focus();
}

const LINK_CLASSES =
  'rounded-sm font-bold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** LI·01: email + password, or a sign-in link by email. Validates on submit. */
export function LoginForm() {
  const [values, setValues] = useState<LoginValues>({
    email: '',
    password: '',
    // Drawn ticked in LI·01.
    rememberMe: true,
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    };
  }

  function handleRememberMeChange(event: ChangeEvent<HTMLInputElement>) {
    setValues((previous) => ({ ...previous, rememberMe: event.target.checked }));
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
    // TODO(slice 2): POST /auth/login with result.data, then start the session and go home.
  }

  function handleSignInLink(event: MouseEvent<HTMLButtonElement>) {
    const result = signInLinkSchema.safeParse({ email: values.email });
    if (!result.success) {
      const nextErrors = { email: z.flattenError(result.error).fieldErrors.email?.[0] };
      setErrors(nextErrors);
      focusFirstInvalid(event.currentTarget.form, nextErrors);
      return;
    }
    // The password is not needed for a link, so any error under it no longer applies.
    setErrors({});
    // TODO(slice 3): POST /auth/magic-link with result.data, then go to LOGIN_ROUTES.linkSent.
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col">
      <p className="mt-5 text-left text-body-sm text-muted md:text-center">or log in with email</p>
      <TextField
        label="Email address"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="name@example.com"
        leadingIcon={<MailIcon />}
        value={values.email}
        error={errors.email}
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
        error={errors.password}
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
      <Button type="submit" isFullWidth className="mt-7 justify-start px-4 md:justify-center">
        Log in
      </Button>
      <p className="mt-5 text-caption text-muted md:text-center">or skip the password</p>
      <Button
        variant="secondary"
        isFullWidth
        className="mt-5 text-label"
        onClick={handleSignInLink}
      >
        Email me a sign-in link
      </Button>
      <p className="mt-5 text-caption text-muted md:text-center">
        No password needed. We&apos;ll email you a secure one-time link.
      </p>
    </form>
  );
}
