'use client';

import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { getErrorCode } from '@/lib/api-client';

import { useConversation } from '../hooks/useConversation';
import type { LiveMessages } from '../hooks/useLiveMessages';
import { MESSAGES_HREF } from '../links';
import type { Conversation, Inbox } from '../schemas';
import { NO_ACCESS_COPY } from '../send-errors';
import { topicView } from '../topics';
import { Composer } from './Composer';
import { MessageList } from './MessageList';
import { NoAccess } from './NoAccess';
import { TopicAvatar } from './TopicAvatar';

const NOT_FOUND_CODES: readonly (string | undefined)[] = [
  'conversation_not_found',
  // The address isn't a conversation's.
  'validation_failed',
];

function PaneSkeleton() {
  return (
    <SkeletonGroup label="Loading the conversation" className="flex flex-1 flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-5 md:px-6">
        <Skeleton className="size-11 rounded-full" />
        <div>
          <Skeleton className="h-5 w-44 rounded-sm" />
          <Skeleton className="mt-1.5 h-4 w-32 rounded-sm" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
        <Skeleton className="h-16 w-3/5" />
        <Skeleton className="h-16 w-3/5 self-end" />
        <Skeleton className="h-20 w-3/5" />
      </div>
      <Skeleton className="mx-4 mb-4 h-18 md:mx-6 md:mb-6" />
    </SkeletonGroup>
  );
}

/** Without access they can still answer what the care team started. */
const isClosedTo = (inbox: Inbox | undefined, { messages }: Conversation) =>
  inbox?.canMessage === false && messages[0]?.author.type === 'patient';

type ConversationPaneProps = {
  conversationId: string;
  live: LiveMessages;
  inbox?: Inbox;
  now: Date;
  /** The right end of its header. */
  headerEnd?: (conversation: Conversation) => ReactNode;
};

/** P2·33 and P2·43 right: one conversation, with a box to reply. */
export function ConversationPane({
  conversationId,
  live,
  inbox,
  now,
  headerEnd,
}: ConversationPaneProps) {
  const query = useConversation(conversationId);

  function renderBody() {
    if (NOT_FOUND_CODES.includes(getErrorCode(query.error))) {
      return (
        <Alert tone="warning" title="We couldn't find this conversation" className="m-4 md:m-6">
          It may belong to another account. Yours are all under Messages.
          <ButtonLink
            href={MESSAGES_HREF}
            variant="secondary"
            size="sm"
            className="mt-3 flex w-fit"
          >
            All messages
          </ButtonLink>
        </Alert>
      );
    }
    if (query.isLoadingError) {
      return (
        <Alert tone="error" title="We couldn't load this conversation" className="m-4 md:m-6">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="sm"
            className="mt-3 flex"
            onClick={() => void query.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (!query.data) return <PaneSkeleton />;

    const conversation = query.data;
    const { title, about } = topicView(conversation);
    const count = conversation.messages.length;
    const typing = live.typing?.conversationId === conversationId ? live.typing.name : undefined;

    return (
      <>
        <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 md:px-6 md:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <TopicAvatar topic={conversation.topic} />
            <div className="min-w-0">
              <h2 className="truncate text-body-md font-semibold text-heading">{title}</h2>
              <p className="truncate text-caption text-muted">
                About: {about} · {count === 1 ? '1 message' : `${count} messages`}
              </p>
            </div>
          </div>
          {headerEnd?.(conversation)}
        </header>
        <MessageList conversation={conversation} typingName={typing} now={now} />
        {isClosedTo(inbox, conversation) ? (
          <NoAccess reason={NO_ACCESS_COPY} className="m-4 md:m-6" />
        ) : (
          <Composer
            conversationId={conversationId}
            onTyping={() => live.sendTyping(conversationId)}
          />
        )}
      </>
    );
  }

  return (
    <section
      aria-label="Conversation"
      className="flex h-full min-h-0 flex-col rounded-lg border border-border bg-background"
    >
      {renderBody()}
    </section>
  );
}
