'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowLeftIcon, ArrowRightIcon, MailIcon } from '@/components/ui/icons';
import { PhoneField } from '@/components/ui/PhoneField';
import { TextField } from '@/components/ui/TextField';
import { getErrorCode, getFieldErrors } from '@/lib/api-client';

import { useSaveDetails } from '../hooks/useSaveDetails';
import { bookingDetailsSchema, type BookingDetailsInput } from '../schemas';

type FieldName = keyof BookingDetailsInput;
type FieldErrors = Partial<Record<FieldName, string>>;

// Order matters: focus goes to the first invalid field.
const FIELD_NAMES: readonly FieldName[] = ['fullName', 'email', 'phone'];
const BOOKING_NOT_HELD = 'booking_not_held';

function pickFieldErrors(messages: Partial<Record<string, string>>): FieldErrors {
  return { fullName: messages.fullName, email: messages.email, phone: messages.phone };
}

function focusFirstInvalid(form: HTMLFormElement, errors: FieldErrors) {
  const firstInvalid = FIELD_NAMES.find((name) => errors[name]);
  const field = firstInvalid && form.elements.namedItem(firstInvalid);
  // istanbul ignore else -- the named field is always an input; the check satisfies the DOM types.
  if (field instanceof HTMLInputElement) field.focus();
}

type DetailsFormProps = {
  bookingId: string;
  initialValues: BookingDetailsInput;
  /** Guests get "No password needed": the sign-in link comes after payment. */
  isGuest: boolean;
  /** False once the hold has ended: details can't go on to payment. */
  isHeld: boolean;
  backHref: string;
  changeHref: string;
  paymentHref: string;
};

/** 12: name, email and mobile for the booking, then on to payment. */
export function DetailsForm({
  bookingId,
  initialValues,
  isGuest,
  isHeld,
  backHref,
  changeHref,
  paymentHref,
}: DetailsFormProps) {
  const router = useRouter();
  const save = useSaveDetails(bookingId);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleChange(name: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => setValue(name, event.target.value);
  }

  function setValue(name: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = bookingDetailsSchema.safeParse(values);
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

    save.mutate(result.data, {
      onSuccess: () => router.push(paymentHref),
      onError: (error) => {
        // The API's own field checks (validation_failed) go under each field.
        const serverErrors = pickFieldErrors(getFieldErrors(error));
        if (FIELD_NAMES.some((name) => serverErrors[name])) {
          setErrors(serverErrors);
          focusFirstInvalid(form, serverErrors);
        }
      },
    });
  }

  const hasFieldErrors = save.isError && Object.keys(getFieldErrors(save.error)).length > 0;
  const isHoldLost = !isHeld || getErrorCode(save.error) === BOOKING_NOT_HELD;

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
    <form noValidate onSubmit={handleSubmit} className="mt-7 flex flex-col">
      <div className="flex flex-col gap-5">
        <TextField label="Full name" autoComplete="name" {...fieldProps('fullName')} />
        <TextField label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
        <PhoneField
          label="Mobile phone"
          autoComplete="tel"
          placeholder="1 555 014 2290"
          hint="Your country code, then the number. For your sign-in code and appointment reminders."
          name="phone"
          value={values.phone}
          error={errors.phone}
          required
          onValueChange={(phone) => setValue('phone', phone)}
        />
      </div>

      {isGuest && (
        <div className="mt-7 flex items-center gap-3 rounded-md bg-slate-100 px-5 py-4 md:max-w-130">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-background text-heading">
            <MailIcon className="size-5" />
          </span>
          <p className="text-body text-heading">
            <strong>No password needed.</strong> We&apos;ll email you a secure sign-in link after
            payment.
          </p>
        </div>
      )}

      {isHoldLost ? (
        <Alert tone="warning" title="Your hold ended" className="mt-7">
          We held this time for 10 minutes.{' '}
          <Link href={changeHref} className="font-bold underline">
            Pick a time again
          </Link>{' '}
          to carry on.
        </Alert>
      ) : (
        save.isError &&
        !hasFieldErrors && (
          <Alert tone="error" title="We couldn't save your details" className="mt-7">
            Please check your connection and try again.
          </Alert>
        )
      )}

      <div className="mt-7 flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:justify-between">
        <ButtonLink href={backHref} variant="secondary" size="md" className="self-start px-8">
          <ArrowLeftIcon className="size-5" />
          Back
        </ButtonLink>
        <Button
          type="submit"
          size="md"
          className="px-8"
          disabled={isHoldLost}
          isLoading={save.isPending}
          loadingLabel="Saving…"
        >
          Continue to payment
          <ArrowRightIcon className="size-5" />
        </Button>
      </div>
    </form>
  );
}
