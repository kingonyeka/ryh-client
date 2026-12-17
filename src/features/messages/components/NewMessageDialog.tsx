'use client';

import { useId, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { CloseIcon } from '@/components/ui/icons';
import { SelectField } from '@/components/ui/SelectField';
import { TextareaField } from '@/components/ui/TextareaField';

import { useAttachments } from '../hooks/useAttachments';
import { useStartConversation } from '../hooks/useSendMessage';
import { accessProblem, MAX_MESSAGE_LENGTH, sendProblem } from '../send-errors';
import { isTopic, TOPIC_OPTIONS, type Topic } from '../topics';
import { AttachButton, DraftFiles } from './AttachFiles';
import { NoAccess } from './NoAccess';

type NewMessageFormProps = {
  titleId: string;
  topic: Topic;
  replyHours?: string | null;
  onClose: () => void;
  onSent: (conversationId: string) => void;
};

function NewMessageForm({
  titleId,
  topic: first,
  replyHours,
  onClose,
  onSent,
}: NewMessageFormProps) {
  const [topic, setTopic] = useState(first);
  const [body, setBody] = useState('');
  const attachments = useAttachments();
  const start = useStartConversation();
  const text = body.trim();
  const noAccess = accessProblem(start.error);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text || attachments.isUploading) return;
    start.mutate(
      { topic, body: text, attachmentIds: attachments.ids },
      { onSuccess: ({ id }) => onSent(id) },
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id={titleId} className="text-h3 text-heading">
            New message
          </h2>
          <p className="mt-1 text-body-sm text-muted">
            {replyHours
              ? `The care team replies ${replyHours}.`
              : 'Dr. Dieter and the care team read every message.'}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-11 shrink-0 press items-center justify-center rounded-md border border-border-field text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      {noAccess ? (
        <NoAccess reason={noAccess} className="mt-5" />
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
          <SelectField
            label="What's it about?"
            options={TOPIC_OPTIONS}
            value={topic}
            onChange={({ target }) => {
              if (isTopic(target.value)) setTopic(target.value);
            }}
          />
          <TextareaField
            label="Your message"
            value={body}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(event) => setBody(event.target.value)}
            textareaClassName="min-h-36"
          />
          <DraftFiles attachments={attachments} />
          {start.isError && (
            <Alert tone="error" title="Your message wasn't sent">
              {sendProblem(start.error)}
            </Alert>
          )}
          <div className="flex items-center gap-3">
            <AttachButton attachments={attachments} />
            <p className="min-w-0 flex-1 text-caption text-muted">PDF, PNG or JPG, up to 10 MB</p>
            <Button
              type="submit"
              size="md"
              disabled={!text || attachments.isUploading}
              isLoading={start.isPending}
              loadingLabel="Sending your message…"
              className="px-6"
            >
              Send
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

type NewMessageDialogProps = Omit<NewMessageFormProps, 'titleId' | 'topic'> & {
  /** The topic to start with; closed without one. */
  topic?: Topic;
};

/** Not drawn: what it's about, the message and any files. */
export function NewMessageDialog({ topic, ...props }: NewMessageDialogProps) {
  const titleId = useId();

  return (
    <Dialog isOpen={Boolean(topic)} onClose={props.onClose} labelledBy={titleId}>
      {topic && <NewMessageForm titleId={titleId} topic={topic} {...props} />}
    </Dialog>
  );
}
