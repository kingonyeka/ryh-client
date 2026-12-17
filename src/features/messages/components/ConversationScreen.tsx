'use client';

import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon, ClockIcon, LockIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useNow } from '@/hooks/useNow';
import { useRequireAccount } from '@/hooks/useRequireAccount';

import { useInbox } from '../hooks/useInbox';
import { useLiveMessages } from '../hooks/useLiveMessages';
import { conversationHref, MESSAGES_HREF } from '../links';
import { ConversationPane } from './ConversationPane';

/** P2·33 `/messages/:id`: one conversation on its own page, where the API's emails lead. */
export function ConversationScreen({ conversationId }: { conversationId: string }) {
  const account = useRequireAccount(conversationHref(conversationId));
  const isMember = Boolean(account.data);
  const live = useLiveMessages({ isEnabled: isMember, openId: conversationId });
  const inbox = useInbox(isMember);
  const now = useNow();
  const replyHours = inbox.data?.replyHours;

  return (
    <main className="flex-1 px-4 pt-4 pb-4 md:px-8 md:pt-8 lg:pb-10">
      <div className="mx-auto w-full max-w-220">
        <Link
          href={MESSAGES_HREF}
          className="inline-flex h-9 press items-center gap-2 rounded-md border border-border bg-background px-3 text-body font-semibold text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <ArrowLeftIcon className="size-5" />
          Messages
        </Link>
        <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-h3 text-heading md:text-h1">Ask a follow-up question</h1>
            <p className="hidden text-body-compact text-muted md:block">
              Dr. Dieter and the care team read every message.
            </p>
          </div>
          {replyHours && (
            <p className="hidden h-8 items-center gap-2 rounded-md bg-navy-100 px-3 text-body-compact font-medium text-heading md:flex">
              <ClockIcon className="size-4" />
              Replies {replyHours}
            </p>
          )}
        </div>
        <div className="mt-3 h-[calc(100dvh-18.5rem)] min-h-80 md:mt-5 md:h-[calc(100dvh-25rem)] lg:h-[calc(100dvh-20rem)]">
          {account.isLoadingError ? (
            <Alert tone="error" title="We couldn't load your account">
              Please check your connection and try again.
              <Button
                variant="secondary"
                size="sm"
                className="mt-3 flex"
                onClick={() => void account.refetch()}
              >
                Try again
              </Button>
            </Alert>
          ) : now && isMember ? (
            <ConversationPane
              conversationId={conversationId}
              live={live}
              inbox={inbox.data}
              now={now}
            />
          ) : (
            <SkeletonGroup label="Loading the conversation" className="h-full">
              <Skeleton tone="page" className="h-full rounded-lg" />
            </SkeletonGroup>
          )}
        </div>
        <p className="mt-4 hidden items-center justify-center gap-2 text-caption text-muted md:flex">
          <LockIcon className="size-4" />
          Private. Only your care team can read these messages.
        </p>
      </div>
    </main>
  );
}
