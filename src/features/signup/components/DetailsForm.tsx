'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { MailIcon } from '@/components/ui/icons';
import { PhoneField } from '@/components/ui/PhoneField';
import { TextField } from '@/components/ui/TextField';
import { useNextPath } from '@/hooks/useNextPath';

import { AUTH_LINKS, SIGNUP_ROUTES } from '../constants';
import { useSignup } from '../hooks/useSignup';
import { useStartSignup } from '../hooks/useStartSignup';
import { detailsSchema, type SignupDetails } from '../schemas';
import { getFieldErrors } from '../signup-errors';
import { SignupErrorAlert } from './SignupErrorAlert';

type FieldName = keyof SignupDetails;
type FieldErrors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first invalid field.
const FIELD_NAMES: readonly FieldName[] = ['fullName', 'email', 'phone'];

function pickFieldErrors(messages: Partial<Record<string, string>>): FieldErrors {
  return { fullName: messages.fullName, email: messages.email, phone: messages.phone };
}

function focusFirstInvalid(form: HTMLFormElement, errors: FieldErrors) {
  const firstInvalid = FIELD_NAMES.find((name) => errors[name]);
  const field = firstInvalid && form.elements.namedItem(firstInvalid);
  // istanbul ignore else -- the named field is always an input; the check satisfies the DOM types.
  if (field instanceof HTMLInputElement) field.focus();
}

const LEGAL_LINK_CLASSES =
  'underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

export function DetailsForm() {
  const router = useRouter();
  const next = useNextPath();
  const { state, update } = useSignup();
  const startSignup = useStartSignup();
  const [values, setValues] = useState<SignupDetails>({
    fullName: state.fullName ?? '',
    email: state.email ?? '',
    phone: state.phone ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  // One key per intent: a plain retry reuses it, edited details get a new one.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => setValue(name, event.target.value);
  }

  function setValue(name: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    if (startSignup.isError) {
      startSignup.reset();
      setIdempotencyKey(crypto.randomUUID());
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = detailsSchema.safeParse(values);
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      const nextErrors = pickFieldErrors({
        fullName: fieldErrors.fullName?.[0],
        email: fieldErrors.email?.[0],
        phone: fieldErrors.phone?.[0],
      });
      setErrors(nextErrors);
      focusFirstInvalid(form, nextErrors);
      return;
    }

    startSignup.mutate(
      { details: result.data, idempotencyKey },
      {
        onSuccess: ({ registrationId, email, sentTo }) => {
          // A new registration replaces any earlier one, including a verified code.
          update({
            ...result.data,
            email,
            registrationId,
            sentTo,
            next: next ?? undefined,
            registrationToken: undefined,
          });
          router.push(SIGNUP_ROUTES.verify);
        },
        onError: (error) => {
          // The API's own field checks (validation_failed) go under each field.
          const serverErrors = pickFieldErrors(getFieldErrors(error));
          if (FIELD_NAMES.some((name) => serverErrors[name])) {
            setErrors(serverErrors);
            focusFirstInvalid(form, serverErrors);
          }
        },
      },
    );
  }

  const hasServerFieldErrors =
    startSignup.isError && Object.keys(getFieldErrors(startSignup.error)).length > 0;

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
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-3">
      <p className="mt-5 text-left text-body-sm text-muted md:text-center short:mt-4">
        or sign up with email
      </p>
      <TextField
        label="Full name"
        autoComplete="name"
        labelClassName="text-body-sm"
        placeholder="e.g. Jane Test"
        hint="Use the name you'd like your team to see."
        {...fieldProps('fullName')}
      />
      <TextField
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        leadingIcon={<MailIcon />}
        {...fieldProps('email')}
      />
      <PhoneField
        label="Mobile number (optional)"
        autoComplete="tel"
        placeholder="1 555 000 0000"
        hint="Your country code, then the number. We'll email you a 6-digit code, and text it to this number too if you add one."
        hintClassName="mt-5"
        name="phone"
        value={values.phone}
        error={errors.phone}
        onValueChange={(phone) => setValue('phone', phone)}
      />
      {startSignup.isError && !hasServerFieldErrors && (
        <SignupErrorAlert error={startSignup.error} />
      )}
      <Button type="submit" isFullWidth isLoading={startSignup.isPending} loadingLabel="Sending…">
        Send my code
      </Button>
      <p className="text-caption text-muted">
        By continuing, you agree to our{' '}
        <Link href={AUTH_LINKS.terms} className={LEGAL_LINK_CLASSES}>
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href={AUTH_LINKS.privacy} className={LEGAL_LINK_CLASSES}>
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
