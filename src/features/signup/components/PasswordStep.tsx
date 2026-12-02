'use client';

import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';

import { Button } from '@/components/ui/Button';
import { PasswordField } from '@/components/ui/PasswordField';
import { PasswordStrength } from '@/components/ui/PasswordStrength';
import { getFirstName } from '@/lib/names';
import { AuthCard } from '@/components/ui/AuthCard';

import { SIGNUP_ROUTES } from '../constants';
import { useCompleteSignup } from '../hooks/useCompleteSignup';
import { useRequiredSignupState } from '../hooks/useRequiredSignupState';
import { passwordSchema } from '../schemas';
import { getFieldErrors } from '../signup-errors';

import { SignupErrorAlert } from './SignupErrorAlert';

const STRENGTH_ID = 'password-strength';
// SU·05 draws these fields taller on mobile (55px) than other inputs; desktop stays 48px.
const FIELD_HEIGHT_CLASSES = 'h-14 md:h-12';

export function PasswordStep() {
  const router = useRouter();
  const { state, update } = useRequiredSignupState(['registrationToken', 'email']);
  const completeSignup = useCompleteSignup();
  // Passwords live only in this component's state: never in context, storage or logs.
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasLeftConfirm, setHasLeftConfirm] = useState(false);
  // One key per intent: a plain retry reuses it, an edited password gets a new one.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const isValid = passwordSchema.safeParse({ password, confirmPassword }).success;
  const isMismatch = confirmPassword !== '' && confirmPassword !== password;
  // The API's own password check (validation_failed) goes under the field, not in the box.
  const serverPasswordError = completeSignup.isError
    ? getFieldErrors(completeSignup.error).password
    : undefined;

  function handleEdit(setValue: (value: string) => void) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValue(event.target.value);
      if (completeSignup.isError) {
        completeSignup.reset();
        setIdempotencyKey(crypto.randomUUID());
      }
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // istanbul ignore if -- the submit button is disabled until the form is valid.
    if (!isValid) return;
    completeSignup.mutate(
      { registrationToken: state.registrationToken, password, idempotencyKey },
      {
        // The session itself is started by useCompleteSignup.
        onSuccess: ({ user }) => {
          update({ firstName: getFirstName(user.fullName) });
          router.push(SIGNUP_ROUTES.done);
        },
      },
    );
  }

  return (
    <AuthCard
      eyebrow={['Step 3 of 3', 'Create a password']}
      title="Create a password"
      description="You're verified. Choose a password to log in with next time."
    >
      <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
        {/* Lets password managers save the new password against the right account. */}
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={state.email}
          readOnly
          hidden
        />
        <div>
          <PasswordField
            label="Password"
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
        </div>
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={handleEdit(setConfirmPassword)}
          inputClassName={FIELD_HEIGHT_CLASSES}
          onBlur={() => setHasLeftConfirm(true)}
          error={hasLeftConfirm && isMismatch ? "Passwords don't match." : undefined}
        />
        {completeSignup.isError && !serverPasswordError && (
          <SignupErrorAlert error={completeSignup.error} />
        )}
        <Button
          type="submit"
          isFullWidth
          disabled={!isValid}
          isLoading={completeSignup.isPending}
          loadingLabel="Creating…"
          className="justify-start px-4 md:justify-center"
        >
          Create account &amp; continue
        </Button>
      </form>
    </AuthCard>
  );
}
