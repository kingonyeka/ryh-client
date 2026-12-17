'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';

import { dayLabel } from '../message-dates';
import type { Conversation } from '../schemas';
import { MessageBubble } from './MessageBubble';

/** Closer to the end than this counts as reading the newest. */
const NEAR_END_PX = 120;

type MessageListProps = {
  conversation: Conversation;
  /** Who in the care team is writing. */
  typingName?: string;
  now: Date;
};

/** The messages by day, opened at the newest; new ones scroll into view unless reading back. */
export function MessageList({ conversation, typingName, now }: MessageListProps) {
  const { id, messages, seenByStaffAt } = conversation;
  const boxRef = useRef<HTMLDivElement>(null);
  const isNearEnd = useRef(true);
  const newest = messages.at(-1);
  const isNewestOwn = newest?.author.type === 'patient';
  const readUntil = seenByStaffAt ? Date.parse(seenByStaffAt) : -Infinity;

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (box && (isNearEnd.current || isNewestOwn)) box.scrollTop = box.scrollHeight;
  }, [id, newest?.id, isNewestOwn, typingName]);

  function handleScroll() {
    const box = boxRef.current;
    // istanbul ignore next -- it's the box that scrolled.
    if (!box) return;
    isNearEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_END_PX;
  }

  return (
    <div
      ref={boxRef}
      role="log"
      aria-label="Messages"
      // Scrollable with the keyboard.
      tabIndex={0}
      onScroll={handleScroll}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus md:px-6"
    >
      <ol className="flex flex-col gap-5">
        {messages.map((message, index) => {
          const day = dayLabel(message.createdAt, now);
          const before = messages[index - 1];
          const isNewDay = !before || dayLabel(before.createdAt, now) !== day;
          return (
            <Fragment key={message.id}>
              {isNewDay && (
                <li className="flex items-center gap-3 text-caption text-muted">
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  {day}
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                </li>
              )}
              <MessageBubble
                message={message}
                isRead={readUntil >= Date.parse(message.createdAt)}
              />
            </Fragment>
          );
        })}
      </ol>
      {typingName && <p className="mt-4 text-caption text-muted">{typingName} is typing…</p>}
    </div>
  );
}
