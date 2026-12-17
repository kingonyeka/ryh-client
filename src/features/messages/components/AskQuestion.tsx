'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { MessageIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { TextareaField } from '@/components/ui/TextareaField';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorCode } from '@/lib/api-client';

import { useInbox, useStartConversation } from '../hooks/useInbox';

const MESSAGING_NOT_AVAILABLE = 'messaging_not_available';
/** The API's limit, less room for the line that says what it's about. */
const MAX_LENGTH = 4800;

type AskQuestionProps = {
  /** Id for the heading, when a dialog is named by it. */
  titleId?: string;
  /** What they're reading, e.g. "Fit Consultation report, 26 Nov 2026": sent under the question. */
  about: string;
  /** Example questions that fill the box. */
  suggestions?: readonly string[];
  onSent?: () => void;
};

/** RP·03 "Ask a question": starts a conversation with the care team. */
export function AskQuestion({ titleId, about, suggestions = [], onSent }: AskQuestionProps) {
  const toast = useToast();
  const inbox = useInbox();
  const start = useStartConversation();
  const [question, setQuestion] = useState('');
  // Trying the same question again reuses its id, so it can't arrive twice; new words get a new one.
  const attempt = useRef<{ body: string; clientId: string }>(undefined);

  const isClosed =
    inbox.data?.canMessage === false || getErrorCode(start.error) === MESSAGING_NOT_AVAILABLE;
  const text = question.trim();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text) return;
    const body = `${text}\n\nAbout: ${about}`;
    if (attempt.current?.body !== body) attempt.current = { body, clientId: crypto.randomUUID() };
    start.mutate(
      { topic: 'consultation', ...attempt.current },
      {
        onSuccess: () => {
          attempt.current = undefined;
          setQuestion('');
          toast.show({
            title: 'Your question is on its way',
            description: "We'll let you know when the care team replies.",
          });
          onSent?.();
        },
      },
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-navy-100 text-heading"
        >
          <MessageIcon />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-body-md font-semibold text-heading">
            Ask a question
          </h2>
          <p className="text-caption text-muted">
            {inbox.data?.replyHours
              ? `The care team replies ${inbox.data.replyHours}`
              : 'Your care team will reply'}
          </p>
        </div>
      </div>
      {inbox.isLoading ? (
        <SkeletonGroup label="Loading your messages" className="mt-3">
          <Skeleton className="h-26" />
          <Skeleton className="mt-3 h-10 w-full" />
        </SkeletonGroup>
      ) : isClosed ? (
        <p className="mt-3 rounded-md bg-surface px-4 py-3 text-body-sm text-foreground">
          You can message the care team once you book a call or join a course.{' '}
          <Link
            href="/book"
            className="rounded-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Book a consultation
          </Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3">
          <TextareaField
            label="Your question"
            labelClassName="sr-only"
            placeholder="Type your question about this report…"
            value={question}
            maxLength={MAX_LENGTH}
            onChange={(event) => setQuestion(event.target.value)}
            textareaClassName="mt-0"
          />
          {suggestions.length > 0 && (
            <ul aria-label="Suggestions" className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => setQuestion(suggestion)}
                    className="min-h-7 press rounded-md bg-surface px-3 py-1 text-left text-caption font-semibold text-muted hover:bg-action-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {start.isError && (
            <Alert tone="error" title="Your question wasn't sent" className="mt-3">
              Please check your connection and try again.
            </Alert>
          )}
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            isFullWidth
            disabled={!text}
            isLoading={start.isPending}
            loadingLabel="Sending your question…"
            className="mt-3"
          >
            Send
          </Button>
        </form>
      )}
    </div>
  );
}
