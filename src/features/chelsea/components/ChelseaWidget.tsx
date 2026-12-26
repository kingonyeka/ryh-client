'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

import { teaserMessage } from '../chat-state';
import { useChelsea } from '../ChelseaProvider';
import { CHAT_COPY, CHELSEA_NAME, type Audience } from '../content';
import { ChatConversation } from './ChatConversation';
import { ChatHome } from './ChatHome';
import { ChatLauncher } from './ChatLauncher';
import { ChatTabs } from './ChatTabs';
import { ChatTeaser, teaserFrom } from './ChatTeaser';

/**
 * Pages with their own message box at the foot, where the button would cover its Send button:
 * a conversation with the care team (/messages/:id).
 */
const HIDDEN_ON = /^\/messages\/[^/]+/;

/** CW·01: the greeting teaser appears after a short look at the page. */
export const GREETING_DELAY_MS = 8000;

// Where the widget sits. Portal pages have a tab bar at the bottom below 1200px, so the button
// and the panel sit above it there. The panel's height leaves room for the site header (4.5rem)
// and a 1rem gap below it, so it never covers the header on short laptop screens.
const POSITIONS: Record<Audience, { launcher: string; teaser: string; panel: string }> = {
  visitor: {
    launcher: 'right-6 bottom-6',
    teaser: 'right-4 bottom-26 md:right-25 md:bottom-6',
    panel: 'md:right-6 md:bottom-26 md:max-h-[calc(100dvh-12rem)]',
  },
  member: {
    launcher: 'right-6 bottom-28 lg:bottom-6',
    teaser: 'right-4 bottom-48 md:right-25 md:bottom-28 lg:bottom-6',
    panel:
      'md:right-6 md:bottom-48 md:max-h-[calc(100dvh-17.5rem)] lg:bottom-26 lg:max-h-[calc(100dvh-12rem)]',
  },
};

type ChelseaWidgetProps = {
  /** Visitors (marketing pages) get the greeting teaser; members (portal) don't. */
  audience: Audience;
};

/** "Ask Chelsea" (CW·01–10): the chat button, its teasers and the chat panel. */
export function ChelseaWidget({ audience }: ChelseaWidgetProps) {
  const { state, dispatch, isSending, ask, open, close } = useChelsea();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const position = POSITIONS[audience];
  const { isOpen, view, greeting } = state;
  const reply = teaserMessage(state);
  const isHidden = HIDDEN_ON.test(usePathname());

  // The greeting teaser, once per visit, on public pages only.
  useEffect(() => {
    if (audience !== 'visitor' || greeting !== 'waiting') return;
    const timer = setTimeout(
      () => dispatch({ type: 'greeting', teaser: 'showing' }),
      GREETING_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [audience, greeting, dispatch]);

  // Opening on Home moves focus into the panel; the conversation focuses its message box.
  useEffect(() => {
    if (isOpen && view === 'home') panelRef.current?.focus();
  }, [isOpen, view]);

  function handleClose() {
    close();
    launcherRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // The chat's menu closes itself first.
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    handleClose();
  }

  const showGreeting = !isOpen && !reply && audience === 'visitor' && greeting === 'showing';

  if (isHidden) return null;

  return (
    <>
      {!isOpen && reply && (
        <ChatTeaser
          from={teaserFrom(reply.from === 'team' ? 'team' : 'chelsea', reply.name)}
          avatarName={reply.from === 'team' ? (reply.name ?? 'Reclaim team') : CHELSEA_NAME}
          text={reply.text}
          onOpen={() => open('chat')}
          onHide={() => dispatch({ type: 'hideTeaser' })}
          className={cn('w-75 max-w-[calc(100%-2rem)]', position.teaser)}
        />
      )}
      {showGreeting && (
        <ChatTeaser
          from={CHAT_COPY.teaserFrom}
          avatarName={CHELSEA_NAME}
          text={CHAT_COPY.teaserGreeting}
          onOpen={() => open('home')}
          onHide={() => dispatch({ type: 'greeting', teaser: 'done' })}
          className={cn('w-85 max-w-[calc(100%-2rem)]', position.teaser)}
        />
      )}

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={CHAT_COPY.panelLabel}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={cn(
            'fixed inset-0 z-40 flex h-dvh flex-col overflow-hidden bg-surface focus:outline-none motion-safe:animate-swap md:inset-auto md:h-175 md:w-100 md:rounded-lg md:shadow-overlay',
            position.panel,
          )}
        >
          {view === 'home' ? (
            <>
              <ChatHome
                isSending={isSending}
                pageQuestions={state.questions}
                onAsk={() => dispatch({ type: 'view', view: 'chat' })}
                onSend={ask}
                onClose={handleClose}
              />
              <ChatTabs view={view} onView={(next) => dispatch({ type: 'view', view: next })} />
            </>
          ) : (
            <ChatConversation onClose={handleClose} />
          )}
        </div>
      )}

      <ChatLauncher
        ref={launcherRef}
        isOpen={isOpen}
        unread={state.unread}
        panelId={panelId}
        onToggle={isOpen ? handleClose : () => open()}
        className={cn(position.launcher, isOpen && 'max-md:hidden')}
      />
    </>
  );
}
