'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { NOTIFICATIONS_QUERY_KEY } from '@/features/notifications';

import { markRead } from '../api';
import { openLiveMessages } from '../live-socket';
import {
  addMessage,
  clearUnread,
  conversationQueryKey,
  INBOX_QUERY_KEY,
  refreshInbox,
  setSeenByStaff,
} from '../message-cache';

const TYPING_SHOWS_MS = 3000;
/** The server passes on at most one every 2 seconds. */
const TYPING_EVERY_MS = 2000;
/** How often to ask for new messages while the live connection is down. */
const POLL_MS = 30_000;

/** The bell's "New message from…" is written a moment after the message itself. */
const BELL_DELAY_MS = 2000;

export type Typing = { conversationId: string; name: string };

/**
 * New messages, "Read" and "typing…" as they happen. One connection for every signed-in page: use
 * it through LiveMessagesProvider.
 */
export function useLiveMessages(isEnabled: boolean) {
  const queryClient = useQueryClient();
  const [isLive, setIsLive] = useState(false);
  const [typing, setTyping] = useState<Typing>();
  const connection = useRef<ReturnType<typeof openLiveMessages>>(undefined);
  const lastTypingAt = useRef(0);
  /** The conversation on screen: replies to it are read as they arrive. */
  const openIdRef = useRef<string>(undefined);
  /** Arrived while the tab was hidden: read once it's looked at. */
  const unseenIn = useRef<string>(undefined);

  useEffect(() => {
    if (!isEnabled) return;
    let typingTimer: ReturnType<typeof setTimeout> | undefined;
    let bellTimer: ReturnType<typeof setTimeout> | undefined;

    async function read(id: string) {
      unseenIn.current = undefined;
      clearUnread(queryClient, id);
      // Nothing to tell the member if this fails: opening it again reads it.
      await markRead(id).catch(() => undefined);
    }

    async function handleNewMessage(id: string, isFromStaff: boolean) {
      if (isFromStaff) {
        setTyping(undefined);
        clearTimeout(bellTimer);
        bellTimer = setTimeout(
          () => void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
          BELL_DELAY_MS,
        );
        if (id === openIdRef.current) {
          if (document.visibilityState === 'visible') await read(id);
          else unseenIn.current = id;
        }
      }
      await refreshInbox(queryClient);
    }

    function handleVisibility() {
      const id = unseenIn.current;
      if (document.visibilityState !== 'visible' || !id || id !== openIdRef.current) return;
      void read(id).then(() => refreshInbox(queryClient));
    }

    const live = openLiveMessages({
      onLive: (nowLive) => {
        setIsLive(nowLive);
        // Anything sent before it connected, or while it was down.
        if (nowLive) void queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY });
      },
      onEvent: (event) => {
        const { conversationId } = event;
        if (event.type === 'message.created') {
          if (event.message) addMessage(queryClient, conversationId, event.message);
          else {
            void queryClient.invalidateQueries({ queryKey: conversationQueryKey(conversationId) });
          }
          void handleNewMessage(conversationId, event.message?.author.type !== 'patient');
        } else if (event.type === 'read') {
          if (event.by === 'staff') setSeenByStaff(queryClient, conversationId, event.at);
        } else {
          setTyping({ conversationId, name: event.by.name || 'Care team' });
          clearTimeout(typingTimer);
          typingTimer = setTimeout(() => setTyping(undefined), TYPING_SHOWS_MS);
        }
      },
    });
    connection.current = live;
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearTimeout(typingTimer);
      clearTimeout(bellTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      live.close();
    };
  }, [isEnabled, queryClient]);

  useEffect(() => {
    if (!isEnabled || isLive) return;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY });
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [isEnabled, isLive, queryClient]);

  const sendTyping = useCallback((conversationId: string) => {
    const now = Date.now();
    if (now - lastTypingAt.current < TYPING_EVERY_MS) return;
    lastTypingAt.current = now;
    connection.current?.typing(conversationId);
  }, []);

  const setOpenId = useCallback((id: string | undefined) => {
    openIdRef.current = id;
  }, []);

  return useMemo(() => ({ typing, sendTyping, setOpenId }), [typing, sendTyping, setOpenId]);
}

export type LiveMessages = ReturnType<typeof useLiveMessages>;
