import Link from 'next/link';
import type { ReactNode } from 'react';

import { UsersIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { ChatMessage } from '../chat-state';
import { CHAT_COPY, CHELSEA_NAME, TEAM_NAME, teamLabel } from '../content';
import { chatLink, splitLinks } from '../links';
import { ChatAvatar } from './ChatAvatar';
import { LinkCard } from './LinkCard';

const TALK_TO_TEAM_ACTION = 'talk_to_team';
const LINK_CLASS = 'font-semibold underline underline-offset-2';

/** The message text, with any links in it made followable. */
function MessageText({ text }: { text: string }) {
  return splitLinks(text).map((part, index) => {
    if (part.kind === 'text') return part.text;
    const link = chatLink(part.url);
    if (!link) return part.text;
    return link.kind === 'internal' ? (
      <Link key={index} href={link.href} className={LINK_CLASS}>
        {part.text}
      </Link>
    ) : (
      <a
        key={index}
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK_CLASS}
      >
        {part.text}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  });
}

type BubbleRowProps = { avatar: ReactNode; children: ReactNode };

/** Chelsea's or the team's bubble, with the avatar at its foot (CW·03). */
export function TheirBubble({ avatar, children }: BubbleRowProps) {
  return (
    <div className="flex items-end gap-2">
      {avatar}
      <div className="max-w-76 min-w-0 rounded-lg border border-border bg-background px-3 py-3 text-body-compact break-words text-foreground">
        {children}
      </div>
    </div>
  );
}

type ChatMessageRowProps = {
  message: ChatMessage;
  onRetry: (localId: string) => void;
};

/** One message: the visitor's on the right, Chelsea's and the team's on the left with cards. */
export function ChatMessageRow({ message, onRetry }: ChatMessageRowProps) {
  if (message.from === 'you') {
    return (
      <div className="flex flex-col items-end gap-1">
        <p
          className={cn(
            'max-w-76 rounded-lg bg-orange-700 px-3 py-3 text-body-compact break-words text-on-primary',
            message.status === 'sending' && 'opacity-80',
          )}
        >
          <span className="sr-only">You: </span>
          {message.text}
        </p>
        {message.status === 'failed' && (
          <p className="text-caption text-error-strong">
            {message.problem === 'rate_limited' ? CHAT_COPY.rateLimited : CHAT_COPY.notSent}{' '}
            <button
              type="button"
              onClick={() => onRetry(message.id)}
              className="font-semibold underline underline-offset-2"
            >
              {CHAT_COPY.tryAgain}
            </button>
          </p>
        )}
      </div>
    );
  }

  const isTeam = message.from === 'team';
  const cards = message.buttons.filter(
    (button) => button.action !== TALK_TO_TEAM_ACTION && button.url !== null,
  );

  return (
    <div className="flex flex-col gap-3">
      <TheirBubble
        avatar={
          isTeam ? <ChatAvatar name={message.name ?? TEAM_NAME} tone="team" /> : <ChatAvatar />
        }
      >
        {isTeam ? (
          <span className="mb-1 block text-eyebrow font-normal text-muted">
            {teamLabel(message.name)}
            <span className="sr-only">: </span>
          </span>
        ) : (
          <span className="sr-only">{CHELSEA_NAME}: </span>
        )}
        <span className="whitespace-pre-line">
          <MessageText text={message.text} />
        </span>
      </TheirBubble>
      {cards.length > 0 && (
        <div className="flex flex-col gap-3 pl-8">
          {cards.map((button) => (
            <LinkCard key={`${button.label}-${button.url}`} button={button} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Chelsea is writing (CW·03). */
export function TypingDots() {
  return (
    <TheirBubble avatar={<ChatAvatar />}>
      <span role="status" className="flex h-5 items-center gap-1">
        <span className="sr-only">{CHAT_COPY.typing}</span>
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            aria-hidden="true"
            className="size-1.5 rounded-full bg-navy-300 motion-safe:animate-pulse"
          />
        ))}
      </span>
    </TheirBubble>
  );
}

/** CW·07: where the chat moved to the team. */
export function HandoffLine() {
  return (
    <p className="flex items-center justify-center gap-2 text-caption text-subtle">
      <UsersIcon className="size-4" />
      {CHAT_COPY.handedOff}
    </p>
  );
}
