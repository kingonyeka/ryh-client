'use client';

import { useState, type FormEvent, type KeyboardEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { SendIcon } from '@/components/ui/icons';
import { useMediaQuery } from '@/hooks/useMediaQuery';

import { useAttachments } from '../hooks/useAttachments';
import { useSendReply } from '../hooks/useSendMessage';
import { accessProblem, MAX_MESSAGE_LENGTH, sendProblem } from '../send-errors';
import { AttachButton, DraftFiles } from './AttachFiles';
import { NoAccess } from './NoAccess';

type ComposerProps = { conversationId: string; onTyping: () => void };

/** P2·33 foot: write a reply, add files, send. With a keyboard, Enter sends and Shift+Enter breaks. */
export function Composer({ conversationId, onTyping }: ComposerProps) {
  const [body, setBody] = useState('');
  const attachments = useAttachments();
  const reply = useSendReply(conversationId);
  const hasKeyboard = useMediaQuery('(pointer: fine)');
  const text = body.trim();
  const canSend = Boolean(text) && !attachments.isUploading && !reply.isPending;
  const noAccess = accessProblem(reply.error);

  function send() {
    if (!canSend) return;
    reply.mutate(
      { body: text, attachmentIds: attachments.ids },
      {
        onSuccess: () => {
          setBody('');
          attachments.clear();
        },
      },
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const isPlainEnter = event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing;
    if (!hasKeyboard || !isPlainEnter) return;
    event.preventDefault();
    send();
  }

  if (noAccess) return <NoAccess reason={noAccess} className="m-4 md:m-6" />;

  return (
    <form onSubmit={handleSubmit} className="px-3 pb-3 md:px-6 md:pb-6">
      <div className="flex flex-col gap-3 rounded-md bg-surface p-2 md:p-3">
        {reply.isError && (
          <Alert tone="error" title="Your message wasn't sent">
            {sendProblem(reply.error)}
          </Alert>
        )}
        <DraftFiles attachments={attachments} />
        <div className="flex items-end gap-2 md:gap-3">
          <AttachButton attachments={attachments} />
          <label className="min-w-0 flex-1">
            <span className="sr-only">Your message</span>
            <textarea
              rows={1}
              value={body}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Message…"
              onChange={(event) => {
                setBody(event.target.value);
                onTyping();
              }}
              onKeyDown={handleKeyDown}
              className="block field-sizing-content max-h-36 min-h-12 w-full resize-none rounded-md border border-border-field bg-background px-3 py-2.75 text-base text-heading placeholder:text-muted focus:border-border-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            />
          </label>
          <Button
            type="submit"
            size="md"
            disabled={!canSend && !reply.isPending}
            isLoading={reply.isPending}
            loadingLabel="Sending your message…"
            className="gap-2 px-3.5 md:px-6"
          >
            <span className="sr-only md:not-sr-only">Send</span>
            {!reply.isPending && <SendIcon />}
          </Button>
        </div>
        {attachments.ids.length > 0 && !text && (
          <p className="text-caption text-muted">Add a few words to send with your file.</p>
        )}
      </div>
    </form>
  );
}
