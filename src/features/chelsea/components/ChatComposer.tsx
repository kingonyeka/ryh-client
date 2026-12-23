'use client';

import { useEffect, useState, type FormEvent, type RefObject } from 'react';

import { SendIcon } from '@/components/ui/icons';

import { CHAT_COPY } from '../content';

/** The API's limit for one message. */
export const MAX_MESSAGE_LENGTH = 2000;

type ChatComposerProps = {
  /** The message box, so the conversation can return focus to it. */
  inputRef: RefObject<HTMLInputElement | null>;
  placeholder: string;
  isSending: boolean;
  onSend: (text: string) => void;
};

/** CW·03 foot: one line to write in, the send button and the note about who answers. */
export function ChatComposer({ inputRef, placeholder, isSending, onSend }: ChatComposerProps) {
  const [text, setText] = useState('');
  const message = text.trim();
  const canSend = message !== '' && !isSending;

  // The conversation opens ready to type.
  useEffect(() => {
    inputRef.current?.focus();
  }, [inputRef]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSend) return;
    onSend(message);
    setText('');
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-border bg-background px-4 pt-3 pb-4">
      <div className="flex items-center gap-3">
        <label htmlFor="chelsea-message" className="sr-only">
          Message
        </label>
        <input
          ref={inputRef}
          id="chelsea-message"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={placeholder}
          maxLength={MAX_MESSAGE_LENGTH}
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-body-compact text-foreground placeholder:text-muted focus-visible:border-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        />
        <button
          type="submit"
          // Orange even while empty, as drawn; an empty box just isn't sent.
          disabled={isSending}
          aria-label={CHAT_COPY.send}
          className="flex size-10 shrink-0 press items-center justify-center rounded-md bg-primary text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed disabled:opacity-60"
        >
          <SendIcon />
        </button>
      </div>
      <p className="mt-2 text-eyebrow font-normal text-subtle">{CHAT_COPY.footnote}</p>
    </form>
  );
}
