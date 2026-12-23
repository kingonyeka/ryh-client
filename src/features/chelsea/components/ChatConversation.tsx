'use client';

import { useEffect, useRef } from 'react';

import { isHandedOff } from '../chat-state';
import { useChelsea } from '../ChelseaProvider';
import { CHAT_COPY, greetingText, SUGGESTIONS, TALK_TO_TEAM_LABEL } from '../content';
import { useChatContact } from '../hooks/useChatContact';
import { ChatAvatar } from './ChatAvatar';
import { ChatChips } from './ChatChips';
import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';
import { ChatMessageRow, HandoffLine, TheirBubble, TypingDots } from './ChatMessageRow';
import { EmailCard } from './EmailCard';

/** While a message is on its way, only the team can still be asked for (CW·03). */
const WHILE_SENDING = [TALK_TO_TEAM_LABEL];

type ChatConversationProps = { onClose: () => void };

/** CW·03–07, CW·10: the conversation with Chelsea, then the team. */
export function ChatConversation({ onClose }: ChatConversationProps) {
  const { state, dispatch, isSending, send, ask, retry, startNewChat } = useChelsea();
  const contact = useChatContact(state.isOpen);
  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLInputElement>(null);

  const { messages, handoffAfter } = state;
  const handedOff = isHandedOff(state);
  const isSavingEmail = messages.some(
    (message) => message.status === 'sending' && message.sendOptions?.email,
  );
  const needsEmail = handedOff && !contact.isMember && state.email === null;
  const before = handoffAfter === null ? messages : messages.slice(0, handoffAfter);
  const after = handoffAfter === null ? [] : messages.slice(handoffAfter);
  const suggestions = handedOff
    ? []
    : isSending
      ? WHILE_SENDING
      : SUGGESTIONS[contact.isMember ? 'member' : 'visitor'];

  // The newest message stays in view.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages.length, isSending, handedOff]);

  // Saving the email removes its card; focus goes on to the message box, not the page.
  useEffect(() => {
    if (state.email !== null) composerRef.current?.focus();
  }, [state.email]);

  return (
    <>
      <ChatHeader
        isHandedOff={handedOff}
        onBack={() => dispatch({ type: 'view', view: 'home' })}
        onNewChat={startNewChat}
        onClose={onClose}
      />
      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4">
        <div className="mt-auto flex flex-col gap-3">
          <div role="log" aria-label="Conversation" className="flex flex-col gap-3">
            <TheirBubble avatar={<ChatAvatar />}>
              {greetingText(contact.firstName, contact.program)}
            </TheirBubble>
            {before.map((message) => (
              <ChatMessageRow key={message.id} message={message} onRetry={retry} />
            ))}
            {handedOff && <HandoffLine />}
            {needsEmail && (
              <EmailCard isSending={isSavingEmail} onSave={(email) => send(email, { email })} />
            )}
            {after.map((message) => (
              <ChatMessageRow key={message.id} message={message} onRetry={retry} />
            ))}
            {isSending && !handedOff && <TypingDots />}
          </div>
          <ChatChips labels={suggestions} isDisabled={isSending} onSelect={ask} />
        </div>
      </div>
      <ChatComposer
        inputRef={composerRef}
        placeholder={handedOff ? CHAT_COPY.composerTeam : CHAT_COPY.composerChelsea}
        isSending={isSending}
        onSend={ask}
      />
    </>
  );
}
