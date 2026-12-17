'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { LockIcon } from '@/components/ui/icons';
import { SearchField } from '@/components/ui/SearchField';
import { cn } from '@/lib/utils';

import { whenLabel } from '../message-dates';
import type { ConversationRow, Inbox } from '../schemas';
import { topicView } from '../topics';
import { TopicAvatar } from './TopicAvatar';

type RowProps = { row: ConversationRow; href: string; isSelected: boolean; now: Date };

function Row({ row, href, isSelected, now }: RowProps) {
  const { title, about } = topicView(row);
  const isUnread = row.unread > 0;
  const preview = `${row.lastMessageFrom === 'patient' ? 'You: ' : ''}${row.lastMessagePreview ?? ''}`;

  return (
    <li>
      <Link
        href={href}
        aria-current={isSelected ? 'true' : undefined}
        // Picking one beside the inbox isn't a new page: Back still leaves Messages.
        replace={href.includes('?')}
        scroll={false}
        className={cn(
          'flex gap-3 rounded-md border-l-3 p-4 pl-3.25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
          isSelected ? 'border-primary bg-accent-subtle' : 'border-transparent hover:bg-surface',
        )}
      >
        <TopicAvatar topic={row.topic} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="truncate text-label font-semibold text-heading">{title}</h3>
            <p
              className={cn(
                'shrink-0 text-caption',
                isUnread ? 'font-bold text-orange-700' : 'text-muted',
              )}
            >
              {whenLabel(row.lastMessageAt, now)}
            </p>
          </div>
          <p className="truncate text-caption text-muted">{about}</p>
          <div className="flex items-center gap-2">
            <p
              className={cn(
                'min-w-0 flex-1 truncate text-body-compact',
                isUnread ? 'font-semibold text-heading' : 'text-muted',
              )}
            >
              {preview}
            </p>
            {isUnread && (
              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-orange-700 px-1.5 text-eyebrow text-on-primary">
                {row.unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}

const wordsOf = (row: ConversationRow) => {
  const { title, about, option } = topicView(row);
  return [title, about, option, row.lastMessagePreview].join(' ').toLowerCase();
};

type InboxListProps = {
  inbox: Inbox;
  hrefOf: (id: string) => string;
  /** The one open beside the list. */
  selectedId?: string;
  now: Date;
};

/** P2·43 left: every conversation, newest first, with a search. */
export function InboxList({ inbox, hrefOf, selectedId, now }: InboxListProps) {
  const [search, setSearch] = useState('');
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = inbox.conversations.filter((row) =>
    words.every((word) => wordsOf(row).includes(word)),
  );

  return (
    <section
      aria-labelledby="inbox-title"
      className="flex min-h-0 flex-col rounded-lg border border-border bg-background lg:h-full"
    >
      <div className="px-5 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="inbox-title" className="text-body-md font-semibold text-heading">
            Inbox
          </h2>
          {inbox.unread > 0 && (
            <Badge tone="accent" className="px-2 py-1 font-semibold">
              {inbox.unread} unread
            </Badge>
          )}
        </div>
        <SearchField
          label="Search messages"
          placeholder="Search messages"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mt-3.5"
          inputClassName="h-12 border-transparent bg-slate-100"
        />
      </div>
      <p role="status" className="sr-only">
        {words.length > 0 &&
          (found.length === 1 ? '1 conversation' : `${found.length} conversations`)}
      </p>
      {found.length === 0 ? (
        <p className="px-5 py-8 text-center text-body-compact text-muted">No messages match.</p>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-1 px-3 py-4 lg:overflow-y-auto">
          {found.map((row) => (
            <Row
              key={row.id}
              row={row}
              href={hrefOf(row.id)}
              isSelected={row.id === selectedId}
              now={now}
            />
          ))}
        </ul>
      )}
      <p className="mt-auto flex items-center gap-2 border-t border-border px-5 py-5 text-caption text-muted">
        <LockIcon className="size-4 text-success-strong" />
        Private &amp; secure
      </p>
    </section>
  );
}
