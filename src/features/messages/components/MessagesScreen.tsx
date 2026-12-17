'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowRightIcon, MessageIcon, PencilIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { useInbox } from '../hooks/useInbox';
import { useLiveMessages } from '../hooks/useLiveMessages';
import {
  besideInboxHref,
  CONVERSATION_PARAM,
  conversationHref,
  MESSAGES_HREF,
  newMessageHref,
  newMessageTopic,
} from '../links';
import type { Inbox } from '../schemas';
import { NO_ACCESS_COPY } from '../send-errors';
import { ConversationPane } from './ConversationPane';
import { InboxList } from './InboxList';
import { NewMessageDialog } from './NewMessageDialog';
import { NoAccess } from './NoAccess';

/** Where the conversation fits beside the inbox (the `lg` breakpoint). */
const WIDE = '(min-width: 75rem)';
// 768px tall on the 1024px frame; never too short to read.
const GRID_CLASSES =
  'mt-6 grid grid-cols-1 gap-6 lg:h-[calc(100dvh-16.5rem)] lg:min-h-120 lg:grid-cols-[23.75rem_minmax(0,1fr)]';
const SKELETON_ROWS = 3;

function InboxSkeleton() {
  return (
    <SkeletonGroup label="Loading your messages" className={GRID_CLASSES}>
      <div className="rounded-lg border border-border bg-background p-5">
        <Skeleton className="h-6 w-20 rounded-sm" />
        <Skeleton className="mt-4 h-12" />
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="mt-6 flex gap-3">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-3/5 rounded-sm" />
              <Skeleton className="mt-2 h-3 w-2/5 rounded-sm" />
              <Skeleton className="mt-2 h-4 w-full rounded-sm" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton tone="page" className="hidden rounded-lg lg:block" />
    </SkeletonGroup>
  );
}

function NoMessages({ canMessage }: { canMessage: boolean }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-background px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-orange-50 text-orange-700"
      >
        <MessageIcon className="size-6" />
      </span>
      <h2 className="mt-4 text-subheading text-heading">No messages yet</h2>
      {canMessage ? (
        <p className="mt-1 max-w-110 text-body text-muted">
          Ask about your report, your visits, your payments or the program.
        </p>
      ) : (
        <NoAccess reason={NO_ACCESS_COPY} className="mt-3 max-w-120" />
      )}
    </div>
  );
}

/**
 * P2·43 `/messages`: the inbox, with the newest conversation (or `?conversation=`) beside it from
 * 1200px. Below that only the inbox, so a conversation isn't marked read until it's opened.
 */
export function MessagesScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const account = useRequireAccount(MESSAGES_HREF);
  const isWide = useMediaQuery(WIDE);
  const now = useNow();

  const isMember = Boolean(account.data);
  const requested = params.get(CONVERSATION_PARAM);
  const inbox = useInbox(isMember);
  const rows = inbox.data?.conversations ?? [];
  const openRow = rows.find(({ id }) => id === requested) ?? rows[0];
  const openId = isWide ? openRow?.id : undefined;
  const live = useLiveMessages({ isEnabled: isMember, openId });
  const failed = [account, inbox].find((query) => query.isLoadingError);

  const canMessage = inbox.data?.canMessage ?? false;
  const topic = canMessage ? newMessageTopic(params) : undefined;

  function renderInbox(data: Inbox, at: Date) {
    if (data.conversations.length === 0) return <NoMessages canMessage={data.canMessage} />;
    return (
      <div className={GRID_CLASSES}>
        <InboxList
          inbox={data}
          hrefOf={isWide ? besideInboxHref : conversationHref}
          selectedId={openId}
          now={at}
        />
        {openId && (
          <ConversationPane
            key={openId}
            conversationId={openId}
            live={live}
            inbox={data}
            now={at}
            headerEnd={({ id }) => (
              <ButtonLink
                href={conversationHref(id)}
                variant="secondary"
                size="sm"
                className="shrink-0 gap-2 text-label"
              >
                Open conversation
                <ArrowRightIcon className="size-4" />
              </ButtonLink>
            )}
          />
        )}
      </div>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-13">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-h2 text-heading md:text-h1">Messages</h1>
            <p className="mt-1 text-body-md text-muted">
              Ask Dr. Dieter and the care team anything about your care.
            </p>
          </div>
          {canMessage && (
            <Button
              size="md"
              className="gap-2 px-6"
              leadingIcon={<PencilIcon />}
              onClick={() => router.push(newMessageHref('consultation'), { scroll: false })}
            >
              New message
            </Button>
          )}
        </div>
        {failed ? (
          <Alert tone="error" title="We couldn't load your messages" className="mt-6">
            Please check your connection and try again.
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 flex"
              isLoading={failed.isFetching}
              loadingLabel="Loading again…"
              onClick={() => void failed.refetch()}
            >
              Try again
            </Button>
          </Alert>
        ) : inbox.data && now ? (
          renderInbox(inbox.data, now)
        ) : (
          <InboxSkeleton />
        )}
      </div>
      <NewMessageDialog
        topic={topic}
        replyHours={inbox.data?.replyHours}
        onClose={() => router.replace(MESSAGES_HREF, { scroll: false })}
        onSent={(id) => router.replace(conversationHref(id))}
      />
    </main>
  );
}
