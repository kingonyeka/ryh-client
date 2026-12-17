'use client';

import { useState } from 'react';

import { DocumentIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { formatClock } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { getAttachmentLink } from '../api';
import type { Attachment, Message } from '../schemas';
import { AuthorAvatar } from './TopicAvatar';

const BYTES_PER_KB = 1024;

/** "840 KB" or "1.2 MB" */
function sizeText(bytes: number) {
  const kb = bytes / BYTES_PER_KB;
  return kb < BYTES_PER_KB
    ? `${Math.max(1, Math.round(kb))} KB`
    : `${(kb / BYTES_PER_KB).toFixed(1)} MB`;
}

type FileButtonProps = { file: Attachment; isOwn: boolean };

/** Opens a file in a new tab: its link is made on request and only works for 15 minutes. */
function FileButton({ file, isOwn }: FileButtonProps) {
  const toast = useToast();
  const [isOpening, setIsOpening] = useState(false);

  async function handleOpen() {
    // Opened before asking for the link: browsers block tabs opened later than the tap.
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    setIsOpening(true);
    try {
      const url = await getAttachmentLink(file.id);
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } catch {
      tab?.close();
      toast.show({
        title: "The file didn't open",
        description: 'Please check your connection and try again.',
      });
    } finally {
      setIsOpening(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleOpen()}
      disabled={isOpening}
      aria-busy={isOpening || undefined}
      className={cn(
        'mt-2 flex max-w-full press items-center gap-2 rounded-md px-3 py-2 text-left text-caption focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-progress',
        isOwn ? 'bg-navy-700 text-on-brand' : 'bg-background text-heading',
      )}
    >
      <DocumentIcon />
      <span className="min-w-0 truncate font-semibold">{file.filename}</span>
      <span className="shrink-0">{sizeText(file.bytes)}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </button>
  );
}

type MessageBubbleProps = {
  message: Message;
  /** The care team opened the conversation after it was sent. */
  isRead: boolean;
};

/** P2·33: one message, theirs on the right. */
export function MessageBubble({ message, isRead }: MessageBubbleProps) {
  const { author, body, createdAt, attachments } = message;
  const isOwn = author.type === 'patient';
  const time = formatClock(createdAt);

  return (
    <li className={cn('flex gap-3', isOwn && 'justify-end')}>
      {!isOwn && <AuthorAvatar name={author.name} />}
      <div className={cn('flex max-w-[85%] min-w-0 flex-col md:max-w-130', isOwn && 'items-end')}>
        <div
          className={cn(
            'max-w-full rounded-md px-4.5 py-3 text-body-compact wrap-anywhere whitespace-pre-wrap',
            isOwn ? 'bg-navy-900 text-on-brand' : 'bg-slate-100 text-foreground',
          )}
        >
          <span className="sr-only">{isOwn ? 'You: ' : `${author.name || 'Care team'}: `}</span>
          {body}
          {attachments.map((file) => (
            <FileButton key={file.id} file={file} isOwn={isOwn} />
          ))}
        </div>
        <p className="mt-1.5 text-eyebrow font-normal text-muted">
          {isOwn
            ? `${time} · ${isRead ? 'Read' : 'Delivered'}`
            : `${author.name || 'Care team'} · ${time}`}
        </p>
      </div>
    </li>
  );
}
