'use client';

import { useId, useState, type FormEvent } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

import { CHAT_COPY } from '../content';

const emailSchema = z.email();

type EmailCardProps = {
  isSending: boolean;
  onSave: (email: string) => void;
};

/** CW·07: where the team replies if the visitor leaves (only for visitors who aren't signed in). */
export function EmailCard({ isSending, onSave }: EmailCardProps) {
  const [email, setEmail] = useState('');
  const [hasError, setHasError] = useState(false);
  const inputId = useId();
  const errorId = useId();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!emailSchema.safeParse(value).success) {
      setHasError(true);
      return;
    }
    setHasError(false);
    onSave(value);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="ml-8 w-70 max-w-[calc(100%-2rem)] rounded-lg border border-border bg-background p-3"
    >
      <label htmlFor={inputId} className="block text-body-compact font-semibold text-foreground">
        {CHAT_COPY.emailQuestion}
      </label>
      <input
        id={inputId}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
        className={cn(
          'mt-3 h-11 w-full rounded-md border bg-background px-3 text-body-compact text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
          hasError ? 'border-error-field' : 'border-primary',
        )}
      />
      {hasError && (
        <p id={errorId} className="mt-1 text-caption text-error-field">
          {CHAT_COPY.emailInvalid}
        </p>
      )}
      <Button
        type="submit"
        size="sm"
        isFullWidth
        isLoading={isSending}
        loadingLabel="Saving…"
        className="mt-3"
      >
        {CHAT_COPY.emailSave}
      </Button>
    </form>
  );
}
