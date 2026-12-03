'use client';

import { useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { LockIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/ToastProvider';
import { getFieldErrors } from '@/lib/api-client';
import type { Account } from '@/lib/auth';
import { maskEmail } from '@/lib/mask-email';
import { describeRateLimit } from '@/lib/rate-limit';

import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { maskPhone } from '../mask-phone';
import { personalDetailsSchema, type PersonalDetails } from '../schemas';
import type { ProfilePatch } from '../types';
import { VerifiedField } from './VerifiedField';

type FieldName = keyof PersonalDetails;
type FieldErrors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first invalid field.
const FIELD_NAMES: readonly FieldName[] = ['firstName', 'lastName'];

const SAVE_FAILED = {
  title: "We couldn't save your details",
  body: 'Please check your connection and try again.',
};

function focusFirstInvalid(form: HTMLFormElement, errors: FieldErrors) {
  const firstInvalid = FIELD_NAMES.find((name) => errors[name]);
  const field = firstInvalid && form.elements.namedItem(firstInvalid);
  // istanbul ignore else -- the named field is always an input; the check satisfies the DOM types.
  if (field instanceof HTMLInputElement) field.focus();
}

/** Only the names that differ from the saved account (PATCH sends what changed). */
function changedFields(values: PersonalDetails, account: Account): ProfilePatch {
  return Object.fromEntries(
    FIELD_NAMES.filter((name) => values[name].trim() !== account[name]).map((name) => [
      name,
      values[name].trim(),
    ]),
  );
}

/** P2·45 Personal details: edit first and last name; email and mobile are shown, not edited. */
export function PersonalDetailsForm({ account }: { account: Account }) {
  const headingId = useId();
  const toast = useToast();
  const updateProfile = useUpdateProfile();
  const [values, setValues] = useState<PersonalDetails>({
    firstName: account.firstName,
    lastName: account.lastName,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const isDirty = Object.keys(changedFields(values, account)).length > 0;
  const saveError =
    updateProfile.isError && Object.keys(getFieldErrors(updateProfile.error)).length === 0
      ? (describeRateLimit(updateProfile.error) ?? SAVE_FAILED)
      : undefined;

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
      if (updateProfile.isError) updateProfile.reset();
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = personalDetailsSchema.safeParse(values);
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      const nextErrors = {
        firstName: fieldErrors.firstName?.[0],
        lastName: fieldErrors.lastName?.[0],
      };
      setErrors(nextErrors);
      focusFirstInvalid(form, nextErrors);
      return;
    }

    updateProfile.mutate(changedFields(result.data, account), {
      onSuccess: (saved) => {
        setValues({ firstName: saved.firstName, lastName: saved.lastName });
        toast.show({
          title: 'Your details are saved',
          description: "Dr. Dieter's team will use your new details from now on.",
        });
      },
      onError: (error) => {
        // The API's own field checks (validation_failed) go under each field.
        const messages = getFieldErrors(error);
        const serverErrors = { firstName: messages.firstName, lastName: messages.lastName };
        setErrors(serverErrors);
        focusFirstInvalid(form, serverErrors);
      },
    });
  }

  function fieldProps(name: FieldName) {
    return {
      name,
      value: values[name],
      error: errors[name],
      onChange: handleChange(name),
      required: true,
    };
  }

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-lg border border-border bg-background px-4 pt-3 pb-5 md:px-5"
    >
      <h2 id={headingId} className="text-title font-bold text-heading">
        Personal details
      </h2>
      <p className="text-body text-muted">Name, email and mobile number</p>

      <form noValidate onSubmit={handleSubmit} className="mt-3 md:px-1">
        <div className="grid gap-6 md:grid-cols-2">
          <TextField label="First name" autoComplete="given-name" {...fieldProps('firstName')} />
          <TextField label="Last name" autoComplete="family-name" {...fieldProps('lastName')} />
          <VerifiedField
            label="Email"
            value={maskEmail(account.email)}
            isVerified={account.emailVerified}
          />
          <VerifiedField
            label="Mobile phone"
            value={account.phone ? maskPhone(account.phone) : null}
            isVerified={account.phoneVerified}
          />
        </div>

        {saveError && (
          <Alert tone="error" title={saveError.title} className="mt-6">
            {saveError.body}
          </Alert>
        )}

        <div className="mt-11 flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2 text-body-sm text-muted">
            <LockIcon className="size-4 text-success-500" />
            Only you and your care team can see this.
          </p>
          <Button
            type="submit"
            size="sm"
            disabled={!isDirty}
            isLoading={updateProfile.isPending}
            loadingLabel="Saving…"
          >
            Save changes
          </Button>
        </div>
      </form>
    </section>
  );
}
