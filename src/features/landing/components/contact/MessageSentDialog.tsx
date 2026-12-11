'use client';

import { useId } from 'react';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Dialog } from '@/components/ui/Dialog';
import { CheckIcon, MailIcon, XCircleIcon } from '@/components/ui/icons';

import type { ContactRequest } from '../../contact-schema';
import { MARKETING_ROUTES } from '../../constants';
import { MESSAGE_SENT, REQUEST_TYPES } from '../../content/contact';

/** What was sent, with the API's reference and the address the copy went to. */
export type SentRequest = { request: ContactRequest; reference: string; email: string };

type MessageSentDialogProps = {
  sent: SentRequest | null;
  onDone: () => void;
};

/** 05b: confirms the request, with its reference and how we'll get back to them. */
export function MessageSentDialog({ sent, onDone }: MessageSentDialogProps) {
  const titleId = useId();
  const request = sent?.request;
  const firstName = request?.fullName.split(/\s+/)[0];
  const requestType = REQUEST_TYPES.find((type) => type.value === request?.requestType)?.label;
  const rows: { label: string; value: string | undefined }[] = [
    { label: MESSAGE_SENT.reference, value: sent?.reference },
    { label: MESSAGE_SENT.requestType, value: requestType },
    { label: MESSAGE_SENT.replyTo, value: sent?.email },
    { label: MESSAGE_SENT.call, value: request?.phone || undefined },
  ];

  return (
    <Dialog isOpen={sent !== null} onClose={onDone} labelledBy={titleId} className="md:max-w-140">
      <div className="relative px-6 pt-10 pb-8 text-center md:px-10">
        <button
          type="button"
          onClick={onDone}
          aria-label="Close"
          className="absolute top-5 right-5 flex size-9 items-center justify-center rounded-md border border-border-field text-action-text hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <XCircleIcon className="size-5" />
        </button>
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-success-50">
          <span className="flex size-8 items-center justify-center rounded-lg border-2 border-success-strong text-success-strong">
            <CheckIcon className="size-5" />
          </span>
        </span>
        <h2 id={titleId} className="mt-8 text-tagline text-action-text">
          {MESSAGE_SENT.title}
        </h2>
        <p className="mt-4 text-body-md text-muted">
          Thank you, {firstName}. {MESSAGE_SENT.body}
        </p>
        <dl className="mt-6 flex flex-col gap-3 rounded-xl bg-surface px-5 py-5 text-left text-body-compact">
          {rows.map((row) =>
            row.value ? (
              <div key={row.label} className="flex justify-between gap-4">
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right font-semibold break-all text-action-text">{row.value}</dd>
              </div>
            ) : null,
          )}
        </dl>
        <p className="mt-6 flex items-center gap-2 text-left text-caption text-muted">
          <MailIcon className="size-4 shrink-0 text-action-text" />
          {MESSAGE_SENT.copyNote}
        </p>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Button
            variant="secondary"
            size="md"
            className="border-subtle text-label"
            onClick={onDone}
          >
            {MESSAGE_SENT.done}
          </Button>
          <ButtonLink href={MARKETING_ROUTES.home} size="md" className="text-label">
            {MESSAGE_SENT.home}
          </ButtonLink>
        </div>
      </div>
    </Dialog>
  );
}
