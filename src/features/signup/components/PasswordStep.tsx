'use client';

import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PasswordField } from '@/components/ui/PasswordField';

import { SIGNUP_ROUTES } from '../constants';
import { useCompleteSignup } from '../hooks/useCompleteSignup';
import { useRequiredSignupState } from '../hooks/useRequiredSignupState';
import { passwordSchema } from '../schemas';
import { PasswordStrength } from './PasswordStrength';
import { SignupCard } from './SignupCard';

const STRENGTH_ID = 'password-strength';
// SU·05 draws these fields taller on mobile (55px) than other inputs; desktop stays 48px.
const FIELD_HEIGHT_CLASSES = 'h-14 lg:h-12';

function getFirstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export function PasswordStep() {
  const router = useRouter();
  const { state, update } = useRequiredSignupState(['verificationToken', 'email', 'fullName']);
  const completeSignup = useCompleteSignup();
  // Passwords live only in this component's state: never in context, storage or logs.
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasLeftConfirm, setHasLeftConfirm] = useState(false);
  // One key per intent: a plain retry reuses it, an edited password gets a new one.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const isValid = passwordSchema.safeParse({ password, confirmPassword }).success;
  const isMismatch = confirmPassword !== '' && confirmPassword !== password;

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
    if (!isValid) return;
    completeSignup.mutate(
      { verificationToken: state.verificationToken, password, idempotencyKey },
      {
        onSuccess: () => {
          update({ firstName: getFirstName(state.fullName) });
          router.push(SIGNUP_ROUTES.done);
        },
      },
    );
  }

  return (
    <SignupCard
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
        {completeSignup.isError && (
          <Alert tone="error" title="We couldn't create your account">
            Please check your connection and try again.
          </Alert>
        )}
        <Button
          type="submit"
          isFullWidth
          disabled={!isValid}
          isLoading={completeSignup.isPending}
          loadingLabel="Creating…"
          className="justify-start px-4 lg:justify-center"
        >
          Create account &amp; continue
        </Button>
      </form>
    </SignupCard>
  );
}
