'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { CheckCircleIcon } from '@/components/ui/icons';
import { RADIO_DOT_CLASSES, RADIO_INPUT_CLASSES } from '@/components/ui/Radio';
import { TextField } from '@/components/ui/TextField';
import { getErrorCode } from '@/lib/api-client';
import { emailSchema } from '@/lib/email-schema';
import { cn } from '@/lib/utils';

import { joinConsultationWaitlist } from '../api';
import { CONSULTATION_TYPES_QUERY_KEY } from '../hooks/useConsultationTypes';
import type { OptionKey, OptionView } from '../options';

const BOOKINGS_OPEN = 'bookings_open';

type WaitlistCardProps = {
  options: readonly OptionView[];
  /** The member's, to start with. */
  email?: string;
  fullName?: string;
};

/** BK·03 "Join the waitlist": which consultation, and where to email when times open. */
export function WaitlistCard({ options, email: knownEmail = '', fullName }: WaitlistCardProps) {
  const queryClient = useQueryClient();
  const [visitType, setVisitType] = useState<OptionKey>(options[0]?.key ?? 'fit');
  const [email, setEmail] = useState(knownEmail);
  const [emailError, setEmailError] = useState<string>();
  const join = useMutation({
    mutationFn: joinConsultationWaitlist,
    onError: (error) => {
      // Bookings opened meanwhile: the page goes back to Choose.
      if (getErrorCode(error) === BOOKINGS_OPEN) {
        void queryClient.invalidateQueries({ queryKey: CONSULTATION_TYPES_QUERY_KEY });
      }
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const checked = emailSchema.safeParse(email);
    if (!checked.success) {
      setEmailError(checked.error.issues[0]?.message);
      return;
    }
    setEmailError(undefined);
    join.mutate({ email: checked.data, visitType, ...(fullName ? { fullName } : {}) });
  }

  if (join.isSuccess) {
    const chosen = options.find((option) => option.key === visitType);
    return (
      <section
        aria-labelledby="waitlist-title"
        className="rounded-lg border border-border bg-background p-6"
        role="status"
      >
        <CheckCircleIcon aria-hidden="true" className="size-8 text-success-800" />
        <h2 id="waitlist-title" className="mt-4 text-h3 text-heading">
          You&apos;re on the list
        </h2>
        <p className="mt-3 text-body text-muted">
          We&apos;ll email {join.data.email} the moment a time opens
          {chosen ? ` for the ${chosen.title}` : ''}. You&apos;ll still choose your time then.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="waitlist-title"
      className="rounded-lg border border-border bg-background p-6"
    >
      <p className="text-overline text-accent uppercase">Join the waitlist</p>
      <h2 id="waitlist-title" className="mt-3 text-h3 text-heading">
        Get the first open times
      </h2>
      <form onSubmit={submit} noValidate className="mt-6">
        <fieldset>
          <legend className="text-body font-bold text-heading">
            Which consultation are you waiting for?
          </legend>
          <div className="mt-4 flex flex-col gap-4">
            {options.map((option) => (
              <label
                key={option.key}
                className={cn(
                  'flex press items-center gap-3 rounded-md border border-border bg-background px-4 py-3 text-body text-heading',
                  'has-checked:border-primary has-checked:bg-orange-50',
                  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
                )}
              >
                <span className="relative flex size-6 shrink-0">
                  <input
                    type="radio"
                    name="waitlist-type"
                    value={option.key}
                    checked={visitType === option.key}
                    onChange={() => setVisitType(option.key)}
                    className={cn(
                      RADIO_INPUT_CLASSES,
                      'checked:border-primary checked:bg-primary focus-visible:outline-none',
                    )}
                  />
                  <span aria-hidden="true" className={cn(RADIO_DOT_CLASSES, 'top-2 left-2')} />
                </span>
                {option.title}
                {option.price && ` · ${option.price.amount}`}
              </label>
            ))}
          </div>
        </fieldset>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
          className="mt-6"
        />
        {join.isError && (
          <Alert
            tone={getErrorCode(join.error) === BOOKINGS_OPEN ? 'info' : 'error'}
            title={
              getErrorCode(join.error) === BOOKINGS_OPEN
                ? 'Bookings just opened again'
                : "We couldn't add you to the waitlist"
            }
            className="mt-4"
          >
            {getErrorCode(join.error) === BOOKINGS_OPEN
              ? 'Pick your consultation, then a time.'
              : 'Please check your connection and try again.'}
          </Alert>
        )}
        <Button
          type="submit"
          isFullWidth
          className="mt-4"
          isLoading={join.isPending}
          loadingLabel="Joining the waitlist…"
        >
          Join the waitlist
        </Button>
      </form>
      <p className="mt-6 text-caption text-muted">
        No payment now. You&apos;ll still choose your time when bookings open.
      </p>
    </section>
  );
}
