'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { DialogHeading } from '@/components/ui/DialogHeading';
import { PhoneField } from '@/components/ui/PhoneField';
import { TextField } from '@/components/ui/TextField';
import { getErrorCode } from '@/lib/api-client';
import { emailSchema } from '@/lib/email-schema';
import { phoneSchema } from '@/lib/phone-schema';

import type { ContactKind } from '../../api';
import {
  CONTACT_CHANGE_ERROR,
  describeAddressError,
  describeContactProblem,
} from '../../contact-change-errors';
import { CONTACT_COPY } from './copy';

type NewContactStepProps = {
  kind: ContactKind;
  /** Whether they have one already ("Change" or "Add"). */
  hasCurrent: boolean;
  titleId: string;
  isSending: boolean;
  error: unknown;
  onSend: (value: string) => void;
  onClose: () => void;
};

const SCHEMAS = { email: emailSchema, phone: phoneSchema } as const;

/** Not designed: the new email or mobile number, before a code is sent to it. */
export function NewContactStep({
  kind,
  hasCurrent,
  titleId,
  isSending,
  error,
  onSend,
  onClose,
}: NewContactStepProps) {
  const fieldId = useId();
  const copy = CONTACT_COPY[kind];
  const [value, setValue] = useState('');
  const [fieldError, setFieldError] = useState<string>();

  // The API's answer about what was typed shows under the field.
  const addressError = error ? describeAddressError(kind, error) : undefined;
  const isWaiting = getErrorCode(error) === CONTACT_CHANGE_ERROR.resendTooSoon;
  const problem =
    error && !addressError && !isWaiting
      ? describeContactProblem(error, "We couldn't send the code")
      : undefined;

  useEffect(() => document.getElementById(fieldId)?.focus(), [fieldId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = SCHEMAS[kind].safeParse(value);
    if (!checked.success) {
      setFieldError(checked.error.issues[0]?.message);
      return;
    }
    setFieldError(undefined);
    onSend(checked.data);
  }

  const fieldProps = {
    id: fieldId,
    label: copy.fieldLabel,
    hint: copy.fieldHint,
    error: fieldError ?? addressError,
    disabled: isSending,
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="p-6 md:p-8">
      <DialogHeading
        id={titleId}
        title={hasCurrent ? copy.changeTitle : copy.addTitle}
        onClose={onClose}
      />
      <p className="mt-4 text-body text-muted">{copy.lead}</p>

      <div className="mt-8">
        {kind === 'email' ? (
          <TextField
            {...fieldProps}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        ) : (
          <PhoneField
            {...fieldProps}
            autoComplete="tel"
            placeholder="1 555 014 2290"
            value={value}
            onValueChange={setValue}
          />
        )}
      </div>

      {problem && (
        <Alert tone="error" title={problem.title} className="mt-5">
          {problem.body}
        </Alert>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 md:mt-10 md:flex-row">
        <Button variant="secondary" onClick={onClose} disabled={isSending} className="md:w-46">
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isSending}
          loadingLabel="Sending the code…"
          className="md:flex-1"
        >
          Send code
        </Button>
      </div>
    </form>
  );
}
