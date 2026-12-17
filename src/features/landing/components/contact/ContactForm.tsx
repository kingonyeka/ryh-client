'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { SelectField } from '@/components/ui/SelectField';
import { TextareaField } from '@/components/ui/TextareaField';
import { TextField } from '@/components/ui/TextField';
import { getFieldErrors } from '@/lib/api-client';

import { contactErrorMessage } from '../../contact-errors';
import { contactRequestSchema, type ContactField } from '../../contact-schema';
import { MARKETING_ROUTES } from '../../constants';
import { CONTACT_FORM, MESSAGE_MAX_LENGTH, REQUEST_TYPES } from '../../content/contact';
import { useSendContactRequest } from '../../hooks/useSendContactRequest';

import { MessageSentDialog, type SentRequest } from './MessageSentDialog';

const EMPTY = { fullName: '', email: '', phone: '', requestType: '', message: '', consent: false };
const FIELD_ORDER: readonly ContactField[] = [
  'fullName',
  'email',
  'phone',
  'requestType',
  'message',
  'consent',
];

type Values = typeof EMPTY;
type Errors = Partial<Record<ContactField, string>>;

const LABEL = 'text-label text-action-text';
const CONTROL = 'border-subtle text-action-text';
const fieldId = (field: ContactField) => `contact-${field}`;

/** 05: "Send us a request". Checks every field, sends once per request, then confirms it. */
export function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<SentRequest | null>(null);
  // One key per request: a retry of the same values reuses it; any edit makes a new request.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const send = useSendContactRequest();

  function update<K extends keyof Values>(field: K, value: Values[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setIdempotencyKey(crypto.randomUUID());
    // Clears a failed send's alert; a send in progress keeps going.
    if (!send.isPending) send.reset();
  }

  // Shows the messages and moves focus to the first field that needs another look.
  function showErrors(messages: Partial<Record<string, string | undefined>>) {
    const next: Errors = {};
    for (const field of FIELD_ORDER) next[field] = messages[field];
    setErrors(next);
    const first = FIELD_ORDER.find((field) => next[field]);
    if (first) document.getElementById(fieldId(first))?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = contactRequestSchema.safeParse(values);
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      showErrors(Object.fromEntries(FIELD_ORDER.map((field) => [field, fieldErrors[field]?.[0]])));
      return;
    }
    send.mutate(
      { request: result.data, idempotencyKey },
      {
        onSuccess: ({ reference, email }) => setSent({ request: result.data, reference, email }),
        onError: (error) => {
          // The API calls the request type "topic".
          const { topic, ...messages } = getFieldErrors(error);
          showErrors({ ...messages, requestType: topic });
        },
      },
    );
  }

  function handleDone() {
    setSent(null);
    setValues(EMPTY);
    setErrors({});
    setIdempotencyKey(crypto.randomUUID());
    send.reset();
  }

  const failure = send.isError ? contactErrorMessage(send.error) : null;

  return (
    <section
      aria-labelledby="contact-form-title"
      data-reveal
      // Beside the details it fills their height; the message box takes up the difference.
      className="rounded-2xl border border-border bg-background px-6 py-8 md:px-10 md:pt-11 md:pb-9 lg:flex lg:h-full lg:flex-col"
    >
      <h2 id="contact-form-title" className="text-h2 text-action-text">
        {CONTACT_FORM.title}
      </h2>
      <p className="mt-2 text-caption text-muted">{CONTACT_FORM.note}</p>
      <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5 lg:flex-1">
        <TextField
          id={fieldId('fullName')}
          label={CONTACT_FORM.fullName.label}
          hint={CONTACT_FORM.fullName.hint}
          autoComplete="name"
          value={values.fullName}
          error={errors.fullName}
          onChange={(event) => update('fullName', event.target.value)}
          labelClassName={LABEL}
          inputClassName={CONTROL}
        />
        <div className="grid gap-5 md:grid-cols-2 md:gap-4">
          <TextField
            id={fieldId('email')}
            type="email"
            label={CONTACT_FORM.email.label}
            hint={CONTACT_FORM.email.hint}
            autoComplete="email"
            value={values.email}
            error={errors.email}
            onChange={(event) => update('email', event.target.value)}
            labelClassName={LABEL}
            inputClassName={CONTROL}
          />
          <TextField
            id={fieldId('phone')}
            type="tel"
            label={CONTACT_FORM.phone.label}
            hint={CONTACT_FORM.phone.hint}
            autoComplete="tel"
            value={values.phone}
            error={errors.phone}
            onChange={(event) => update('phone', event.target.value)}
            labelClassName={LABEL}
            inputClassName={CONTROL}
          />
        </div>
        <SelectField
          id={fieldId('requestType')}
          label={CONTACT_FORM.requestType.label}
          hint={CONTACT_FORM.requestType.hint}
          placeholder={CONTACT_FORM.requestType.placeholder}
          options={REQUEST_TYPES}
          value={values.requestType}
          error={errors.requestType}
          onChange={(event) => update('requestType', event.target.value)}
          labelClassName={LABEL}
          selectClassName={CONTROL}
        />
        <TextareaField
          id={fieldId('message')}
          label={CONTACT_FORM.message.label}
          hint={CONTACT_FORM.message.hint}
          maxLength={MESSAGE_MAX_LENGTH}
          value={values.message}
          error={errors.message}
          onChange={(event) => update('message', event.target.value)}
          className="lg:flex-1"
          labelClassName={LABEL}
          textareaClassName={`${CONTROL} lg:flex-1`}
        />
        <Checkbox
          id={fieldId('consent')}
          label={CONTACT_FORM.consent}
          checked={values.consent}
          error={errors.consent}
          onChange={(event) => update('consent', event.target.checked)}
          className="mt-2"
        />
        {failure && (
          <Alert tone="error" title={failure.title}>
            {failure.body}
          </Alert>
        )}
        <Button
          type="submit"
          size="lg"
          isFullWidth
          isLoading={send.isPending}
          loadingLabel={CONTACT_FORM.sending}
          className="mt-3 text-label"
        >
          {CONTACT_FORM.submit}
        </Button>
      </form>
      <p className="mt-5 text-caption text-muted">
        {CONTACT_FORM.privacy}{' '}
        <Link href={MARKETING_ROUTES.privacy} className="underline underline-offset-2">
          {CONTACT_FORM.privacyLink}
        </Link>
        .
      </p>
      <MessageSentDialog sent={sent} onDone={handleDone} />
    </section>
  );
}
