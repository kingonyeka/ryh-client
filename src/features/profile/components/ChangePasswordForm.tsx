'use client';

import { useId, useState, type ChangeEvent, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ShieldIcon } from '@/components/ui/icons';
import { PasswordField } from '@/components/ui/PasswordField';
import { PasswordStrength } from '@/components/ui/PasswordStrength';
import { useToast } from '@/components/ui/ToastProvider';
import { useRequestPasswordReset } from '@/features/auth';
import { getErrorCode, getFieldErrors } from '@/lib/api-client';
import type { Account } from '@/lib/auth';
import { maskEmail } from '@/lib/mask-email';
import { passwordSchema } from '@/lib/password-schema';
import { meetsPasswordRules } from '@/lib/password-strength';
import { describeRateLimit, getRetryAfterSeconds, secondsToWait } from '@/lib/rate-limit';

import { useChangePassword } from '../hooks/useChangePassword';

type FieldName = 'currentPassword' | 'newPassword' | 'confirmPassword';
type Values = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;

const EMPTY: Values = { currentPassword: '', newPassword: '', confirmPassword: '' };
const TRY_AGAIN = 'Please check your connection and try again.';

// API error codes that are about one field: the message goes under it.
const FIELD_ERROR_CODES: Record<string, [FieldName, string]> = {
  current_password_invalid: ['currentPassword', "That isn't your current password."],
  current_password_required: ['currentPassword', 'Enter your current password.'],
  password_unchanged: ['newPassword', 'Choose a password different from your current one.'],
  password_contains_email: ['newPassword', "Don't use your email in your password."],
};

function describeFieldErrors(error: unknown): FieldErrors {
  const code = getErrorCode(error);
  const match = code ? FIELD_ERROR_CODES[code] : undefined;
  if (match) return { [match[0]]: match[1] };
  const { currentPassword, newPassword } = getFieldErrors(error);
  return { currentPassword, newPassword };
}

function describeResetError(error: unknown) {
  if (getErrorCode(error) === 'resend_too_soon') {
    return {
      title: 'We just sent you a link',
      description: `You can ask for another in ${secondsToWait(getRetryAfterSeconds(error))}.`,
    };
  }
  const rateLimit = describeRateLimit(error);
  if (rateLimit) return { title: rateLimit.title, description: rateLimit.body };
  return { title: "We couldn't send the email", description: TRY_AGAIN };
}

/** PF·02: change (or, for Google and Apple accounts, set) the password. */
export function ChangePasswordForm({ account }: { account: Account }) {
  const strengthId = useId();
  const toast = useToast();
  const changePassword = useChangePassword();
  const resetEmail = useRequestPasswordReset();
  // Passwords live only in this component's state: never in context, storage or logs.
  const [values, setValues] = useState<Values>(EMPTY);
  const [hasLeftConfirm, setHasLeftConfirm] = useState(false);
  const { hasPassword, email } = account;
  const { currentPassword, newPassword, confirmPassword } = values;

  const isValid =
    (!hasPassword || currentPassword !== '') &&
    passwordSchema.safeParse({ password: newPassword, confirmPassword }).success &&
    meetsPasswordRules(newPassword, { email });
  const isMatch = confirmPassword !== '' && confirmPassword === newPassword;
  const isMismatch = confirmPassword !== '' && !isMatch;
  const fieldErrors = changePassword.isError ? describeFieldErrors(changePassword.error) : {};
  const hasFieldError = Object.values(fieldErrors).some(Boolean);
  const saveError =
    changePassword.isError && !hasFieldError
      ? (describeRateLimit(changePassword.error) ?? {
          title: "We couldn't update your password",
          body: TRY_AGAIN,
        })
      : undefined;

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      // Editing answers the error.
      if (changePassword.isError) changePassword.reset();
    };
  }

  function handleForgot() {
    resetEmail.mutate(
      { email },
      {
        onSuccess: () =>
          toast.show({
            title: 'Check your email',
            description: `We sent a reset link to ${maskEmail(email)}.`,
          }),
        onError: (error) => toast.show(describeResetError(error)),
      },
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // istanbul ignore if -- "Update password" is disabled until the form is valid.
    if (!isValid) return;
    const form = event.currentTarget;
    changePassword.mutate(hasPassword ? { currentPassword, newPassword } : { newPassword }, {
      onSuccess: () => {
        setValues(EMPTY);
        setHasLeftConfirm(false);
        toast.show({
          title: 'Password updated',
          description: 'Other devices were signed out. We emailed you a confirmation.',
        });
      },
      onError: (error) => {
        const invalid = Object.entries(describeFieldErrors(error)).find(([, message]) => message);
        const field = invalid && form.elements.namedItem(invalid[0]);
        if (field instanceof HTMLInputElement) field.focus();
      },
    });
  }

  function fieldProps(name: FieldName) {
    return {
      name,
      value: values[name],
      onChange: handleChange(name),
      error: fieldErrors[name],
      hasLockIcon: false,
      required: true,
    };
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5">
      {/* Lets password managers save the new password against the right account. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      {hasPassword && (
        <PasswordField
          label="Current password"
          autoComplete="current-password"
          hint={
            <>
              <button
                type="button"
                onClick={handleForgot}
                disabled={resetEmail.isPending}
                className="rounded-sm underline hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
              >
                Forgot it?
              </button>{' '}
              We&apos;ll email you a reset link.
            </>
          }
          className="mb-4"
          {...fieldProps('currentPassword')}
        />
      )}
      <div className="grid gap-6 md:grid-cols-2 md:gap-x-5">
        <PasswordField
          label="New password"
          autoComplete="new-password"
          aria-describedby={strengthId}
          {...fieldProps('newPassword')}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          onBlur={() => setHasLeftConfirm(true)}
          hint={isMatch ? 'Passwords match' : undefined}
          {...fieldProps('confirmPassword')}
          error={hasLeftConfirm && isMismatch ? "Passwords don't match." : undefined}
        />
      </div>
      <PasswordStrength
        variant="checklist"
        password={newPassword}
        email={email}
        id={strengthId}
        className="mt-5"
      />

      {saveError && (
        <Alert tone="error" title={saveError.title} className="mt-5">
          {saveError.body}
        </Alert>
      )}

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="flex items-start gap-2 text-caption text-muted">
          <ShieldIcon className="size-4 shrink-0 translate-y-px text-success-strong" />
          You&apos;ll stay signed in on this device. Other devices will be signed out.
        </p>
        <Button
          type="submit"
          size="md"
          disabled={!isValid}
          isLoading={changePassword.isPending}
          loadingLabel="Updating…"
          className="w-full shrink-0 px-5 md:w-auto"
        >
          Update password
        </Button>
      </div>
    </form>
  );
}
