'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { MailIcon, PhoneIcon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/TextField';

import { AUTH_LINKS, SIGNUP_ROUTES } from '../constants';
import { useSignup } from '../hooks/useSignup';
import { useStartSignup } from '../hooks/useStartSignup';
import { detailsSchema, type SignupDetails } from '../schemas';

type FieldName = keyof SignupDetails;
type FieldErrors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first invalid field.
const FIELD_NAMES: readonly FieldName[] = ['fullName', 'email', 'phone'];

const LEGAL_LINK_CLASSES =
  'underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500';

export function DetailsForm() {
  const router = useRouter();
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
    return (event: ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
      if (startSignup.isError) {
        startSignup.reset();
        setIdempotencyKey(crypto.randomUUID());
      }
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = detailsSchema.safeParse(values);
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      const nextErrors: FieldErrors = {
        fullName: fieldErrors.fullName?.[0],
        email: fieldErrors.email?.[0],
        phone: fieldErrors.phone?.[0],
      };
      setErrors(nextErrors);
      const firstInvalid = FIELD_NAMES.find((name) => nextErrors[name]);
      const field = firstInvalid && event.currentTarget.elements.namedItem(firstInvalid);
      if (field instanceof HTMLInputElement) field.focus();
      return;
    }

    startSignup.mutate(
      { details: result.data, idempotencyKey },
      {
        onSuccess: ({ registrationId }) => {
          update({ ...result.data, registrationId });
          router.push(SIGNUP_ROUTES.verify);
        },
      },
    );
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
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <p className="mt-5 text-left text-body-sm text-slate-600 lg:text-center">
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
      <TextField
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        placeholder="+1 (555) 000-0000"
        leadingIcon={<PhoneIcon />}
        hint="We'll text a 6-digit code to this number and email it to you too."
        hintClassName="mt-5"
        {...fieldProps('phone')}
      />
      {startSignup.isError && (
        <Alert tone="error" title="We couldn't send your code">
          Please check your connection and try again.
        </Alert>
      )}
      <Button
        type="submit"
        isFullWidth
        isLoading={startSignup.isPending}
        loadingLabel="Sending…"
        className="justify-start px-4 lg:justify-center"
      >
        Send my code
      </Button>
      <p className="text-caption text-slate-600">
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
