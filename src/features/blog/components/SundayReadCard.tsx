'use client';

import { useMutation } from '@tanstack/react-query';
import { useId, useState, type FormEvent } from 'react';
import { z } from 'zod';

import { SpinnerIcon } from '@/components/ui/icons';
import { ApiError } from '@/lib/api-client';
import { cn } from '@/lib/utils';

import { subscribeNewsletter } from '../api';
import { SUNDAY_READ } from '../content';

const TOO_MANY = 429;
const BAD_REQUEST = 400;
/** The API's limit for an email address. */
const EMAIL_MAX = 254;
const emailSchema = z.email().max(EMAIL_MAX);

function errorText(error: unknown) {
  if (error instanceof ApiError && error.status === TOO_MANY) return SUNDAY_READ.errors.tooMany;
  if (error instanceof ApiError && error.status === BAD_REQUEST) return SUNDAY_READ.errors.invalid;
  return SUNDAY_READ.errors.failed;
}

/**
 * BL4·01's orange card: signs up for the Sunday email. The API emails a link to confirm, and
 * answers the same whether or not the address is already on the list, so the card always says
 * to check the inbox.
 */
export function SundayReadCard({ className }: { className?: string }) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const subscribe = useMutation({ mutationFn: subscribeNewsletter });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email.trim());
    setInvalid(!parsed.success);
    if (parsed.success) subscribe.mutate(parsed.data);
  }

  const error = invalid
    ? SUNDAY_READ.errors.invalid
    : subscribe.isError
      ? errorText(subscribe.error)
      : null;

  return (
    <section
      aria-labelledby={`${fieldId}-title`}
      className={cn(
        'flex h-full flex-col rounded-sm bg-primary p-6 text-on-primary md:p-8',
        className,
      )}
    >
      <p className="text-eyebrow uppercase">{SUNDAY_READ.eyebrow}</p>
      <h3 id={`${fieldId}-title`} className="mt-3 text-h2">
        {SUNDAY_READ.title}
      </h3>
      <p className="mt-4 text-body-compact">{SUNDAY_READ.text}</p>

      <div className="mt-auto pt-8">
        {subscribe.isSuccess ? (
          <div role="status" className="rounded-md bg-background p-4 text-foreground">
            <p className="text-body-md font-semibold">{SUNDAY_READ.sent.title}</p>
            <p className="mt-1 text-body-compact text-muted">{SUNDAY_READ.sent.text}</p>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit}>
            <div className="flex h-12 items-center gap-2 rounded-md bg-background py-1 pr-1 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-on-primary">
              <label htmlFor={fieldId} className="sr-only">
                {SUNDAY_READ.emailLabel}
              </label>
              <input
                id={fieldId}
                type="email"
                name="email"
                autoComplete="email"
                maxLength={EMAIL_MAX}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={SUNDAY_READ.emailLabel}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className="h-full min-w-0 flex-1 bg-transparent text-body-compact text-foreground placeholder:text-subtle focus:outline-none"
              />
              <button
                type="submit"
                disabled={subscribe.isPending}
                aria-busy={subscribe.isPending || undefined}
                className="flex h-10 shrink-0 press items-center gap-2 rounded-sm bg-inverse px-4 text-body-sm font-semibold text-on-brand hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-progress"
              >
                {subscribe.isPending && <SpinnerIcon className="size-4" />}
                {SUNDAY_READ.button}
              </button>
            </div>
            {error && (
              <p id={errorId} role="alert" className="mt-3 text-body-compact font-semibold">
                {error}
              </p>
            )}
          </form>
        )}
        <p className="mt-3 text-caption">{SUNDAY_READ.note}</p>
      </div>
    </section>
  );
}
