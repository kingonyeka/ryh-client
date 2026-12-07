'use client';

import Link from 'next/link';
import { useState, type ChangeEvent, type FormEvent } from 'react';

import { AuthCard } from '@/components/ui/AuthCard';
import { Button } from '@/components/ui/Button';
import { PasswordField } from '@/components/ui/PasswordField';
import { PasswordStrength } from '@/components/ui/PasswordStrength';
import { getFieldErrors } from '@/lib/api-client';
import { passwordSchema } from '@/lib/password-schema';

import { LOGIN_ROUTES, LOG_IN_CRUMB } from '../constants';
import { describeLoginError } from '../login-errors';
import { LoginErrorAlert } from './LoginErrorAlert';

const STRENGTH_ID = 'new-password-strength';
// Drawn 56px tall on mobile (as on sign-up), 48px from 768px.
const FIELD_HEIGHT_CLASSES = 'h-14 md:h-12';

type NewPasswordFormProps = {
  email: string;
  isPending: boolean;
  /** A failed update that isn't about the link (those show FP·05 instead). */
  error: unknown;
  onSubmit: (password: string) => void;
  /** Editing answers the error, so the parent clears it. */
  onEdit: () => void;
};

/** FP·04: choose and confirm a new password, with the same rules and meter as sign-up. */
export function NewPasswordForm({
  email,
  isPending,
  error,
  onSubmit,
  onEdit,
}: NewPasswordFormProps) {
  // Passwords live only in this component's state: never in context, storage or logs.
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasLeftConfirm, setHasLeftConfirm] = useState(false);

  const isValid = passwordSchema.safeParse({ password, confirmPassword }).success;
  const isMismatch = confirmPassword !== '' && confirmPassword !== password;
  // The API's own password check (validation_failed) goes under the field, not in a box.
  const serverPasswordError = error ? getFieldErrors(error).password : undefined;

  function handleEdit(setValue: (value: string) => void) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValue(event.target.value);
      if (error) onEdit();
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // istanbul ignore else -- "Update password" is disabled until the form is valid.
    if (isValid) onSubmit(password);
  }

  return (
    <AuthCard
      eyebrow={[LOG_IN_CRUMB, 'Reset password']}
      separator="/"
      title="Choose a new password"
      description={`For ${email}. Use something you don't use anywhere else.`}
      isTall
    >
      <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col">
        {/* Lets password managers save the new password against the right account. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <PasswordField
          label="New password"
          name="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={handleEdit(setPassword)}
          inputClassName={FIELD_HEIGHT_CLASSES}
          aria-describedby={STRENGTH_ID}
          error={serverPasswordError}
        />
        <PasswordStrength password={password} id={STRENGTH_ID} />
        <PasswordField
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={handleEdit(setConfirmPassword)}
          onBlur={() => setHasLeftConfirm(true)}
          inputClassName={FIELD_HEIGHT_CLASSES}
          error={hasLeftConfirm && isMismatch ? "Passwords don't match." : undefined}
          className="mt-5"
        />
        {Boolean(error) && !serverPasswordError && (
          <LoginErrorAlert message={describeLoginError(error)} />
        )}
        <Button
          type="submit"
          isFullWidth
          disabled={!isValid}
          isLoading={isPending}
          loadingLabel="Updating…"
          className="mt-5 justify-start px-4 md:justify-center"
        >
          Update password
        </Button>
        <Link
          href={LOGIN_ROUTES.login}
          className="mt-5 self-start rounded-sm text-caption text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:self-center"
        >
          <span aria-hidden="true">← </span>Back to log in
        </Link>
      </form>
    </AuthCard>
  );
}
