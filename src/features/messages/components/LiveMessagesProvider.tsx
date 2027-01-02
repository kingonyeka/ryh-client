'use client';

import { createContext, use, useEffect, type ReactNode } from 'react';

import { useAccount } from '@/hooks/useAccount';

import { useLiveMessages, type LiveMessages } from '../hooks/useLiveMessages';

const LiveMessagesContext = createContext<LiveMessages | null>(null);

/**
 * Keeps the live connection open on every signed-in page, so the Messages dot, Home and the
 * inbox follow new messages without a refresh.
 */
export function LiveMessagesProvider({ children }: { children: ReactNode }) {
  const account = useAccount();
  const live = useLiveMessages(Boolean(account.data));
  return <LiveMessagesContext value={live}>{children}</LiveMessagesContext>;
}

/** The live connection, for a page showing the conversation `openId` (or none). */
export function useLiveConversation(openId: string | undefined) {
  const live = use(LiveMessagesContext);
  if (!live) throw new Error('useLiveConversation must be used inside <LiveMessagesProvider>.');
  const { setOpenId } = live;

  useEffect(() => {
    setOpenId(openId);
    return () => setOpenId(undefined);
  }, [openId, setOpenId]);

  return live;
}
