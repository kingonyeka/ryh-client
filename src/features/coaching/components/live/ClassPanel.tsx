'use client';

import { useEffect, useRef, useState } from 'react';

import { ChevronDownIcon, SendIcon } from '@/components/ui/icons';
import { SessionNotes } from '@/features/notes';
import { formatClock } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { handOrder, type ChatMessage, type Classmate } from '../../class-call';

const CHAT_MAX = 500;
const ORDINALS = ['1st', '2nd', '3rd'];
const ordinal = (n: number) => ORDINALS[n - 1] ?? `${n}th`;

export type ClassTab = 'chat' | 'people' | 'notes';

type ClassPanelProps = {
  sessionId: string;
  tab: ClassTab;
  onTab: (tab: ClassTab) => void;
  /** Closing it only hides it, so a half-written note or message is kept. */
  isOpen: boolean;
  messages: readonly ChatMessage[];
  people: readonly Classmate[];
  onSend: (text: string) => void;
  /** Their hand is up: where they are in the queue, and "Lower". */
  onLowerHand: () => void;
  className?: string;
};

function Chat({ messages }: { messages: readonly ChatMessage[] }) {
  const end = useRef<HTMLLIElement>(null);
  useEffect(() => {
    // Braces: newer browsers return a promise from scrolling, which React would take as cleanup.
    void end.current?.scrollIntoView?.({ block: 'end' });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <p className="p-4 text-caption text-muted">No messages yet. Say hello to your cohort.</p>
    );
  }
  return (
    <ol aria-label="Messages" className="flex flex-col gap-4 p-4">
      {messages.map((message) => (
        <li
          key={message.id}
          className={cn('flex flex-col', message.isYou ? 'items-end' : 'items-start')}
        >
          <p className="text-caption">
            <span className={cn('font-semibold', message.isHost ? 'text-accent' : 'text-heading')}>
              {message.isYou ? 'You' : message.name}
            </span>{' '}
            <span className="text-muted">{formatClock(new Date(message.at).toISOString())}</span>
          </p>
          <p
            className={cn(
              'mt-1 max-w-[85%] rounded-md px-3 py-2 text-body-sm',
              message.isYou ? 'bg-brand-deep text-on-brand' : 'bg-surface text-heading',
            )}
          >
            {message.text}
          </p>
        </li>
      ))}
      <li ref={end} aria-hidden="true" />
    </ol>
  );
}

function People({ people }: { people: readonly Classmate[] }) {
  return (
    <ul aria-label="People in class" className="flex flex-col p-2">
      {people.map((person) => (
        <li
          key={person.id}
          className="flex items-center justify-between gap-3 rounded-md px-3 py-2"
        >
          <span className="truncate text-body-sm text-heading">
            {person.isYou ? `${person.name} (you)` : person.name}
            {person.isHost && (
              <span className="ml-2 text-caption font-semibold text-accent">Host</span>
            )}
          </span>
          {person.handSince !== null && (
            <span className="shrink-0 rounded-sm bg-primary px-2 py-0.5 text-caption font-semibold text-on-primary">
              Hand up
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** MT·06's white panel: Chat, People and your notes, your place in the queue, and the message box. */
export function ClassPanel({
  sessionId,
  tab,
  onTab,
  isOpen,
  messages,
  people,
  onSend,
  onLowerHand,
  className,
}: ClassPanelProps) {
  const [text, setText] = useState('');
  const queue = handOrder(people);
  const place = queue.findIndex((person) => person.isYou) + 1;
  const tabs: { id: ClassTab; label: string }[] = [
    { id: 'chat', label: 'Chat' },
    { id: 'people', label: `People · ${people.length}` },
    { id: 'notes', label: 'Notes' },
  ];

  return (
    <section
      aria-label="Class chat, people and notes"
      hidden={!isOpen}
      className={cn('flex min-h-0 flex-col rounded-lg bg-background', className)}
    >
      <div
        role="tablist"
        aria-label="Chat, people or notes"
        className="flex border-b border-border px-4"
      >
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => onTab(id)}
            className={cn(
              'h-12 flex-1 press border-b-2 text-body-sm',
              tab === id
                ? 'border-primary font-semibold text-heading'
                : 'border-transparent text-muted',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto">
        {isOpen && tab === 'chat' && <Chat messages={messages} />}
        {tab === 'people' && <People people={people} />}
        <div hidden={tab !== 'notes'} className="p-4">
          <SessionNotes target={{ kind: 'class', sessionId }} isShown={isOpen && tab === 'notes'} />
        </div>
      </div>
      {place > 0 && (
        <p className="flex items-center justify-between gap-3 bg-warning-subtle px-4 py-3 text-caption text-warning-strong">
          <span className="flex items-center gap-2">
            <ChevronDownIcon className="size-4 rotate-180" />
            Your hand is up · you&apos;re {ordinal(place)} to speak
          </span>
          <button type="button" onClick={onLowerHand} className="press font-semibold text-accent">
            Lower
          </button>
        </p>
      )}
      <form
        // Not under the notes: a private note mustn't end up in the class chat.
        hidden={tab === 'notes'}
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          const message = text.trim();
          if (!message) return;
          onSend(message);
          setText('');
        }}
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Message everyone</span>
          <input
            value={text}
            maxLength={CHAT_MAX}
            placeholder="Message everyone…"
            onChange={(event) => setText(event.target.value)}
            className="h-11 w-full rounded-md border border-border-field px-3 text-body-sm focus-visible:outline-2 focus-visible:outline-focus"
          />
        </label>
        <button
          type="submit"
          aria-label="Send"
          className="flex size-11 shrink-0 press items-center justify-center rounded-md bg-primary text-on-primary hover:bg-primary-hover"
        >
          <SendIcon className="size-5" />
        </button>
      </form>
    </section>
  );
}
