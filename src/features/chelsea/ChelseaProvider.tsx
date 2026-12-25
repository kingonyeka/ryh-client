'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import {
  createContext,
  use,
  useEffect,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from 'react';

import { getErrorCode, RATE_LIMITED } from '@/lib/api-client';

import { getChatMessages, sendChatMessage, startChat } from './api';
import {
  chatReducer,
  INITIAL_CHAT_STATE,
  isSending,
  latestAt,
  type ChatAction,
  type ChatState,
  type ChatView,
  type SendOptions,
} from './chat-state';
import { TALK_TO_TEAM_LABEL, TALK_TO_TEAM_TEXT } from './content';

/** How often the chat asks for the team's replies (the API suggests every few seconds). */
export const POLL_INTERVAL_MS = 5000;

export const chelseaQueryKey = (sessionId: string | null) => ['chelsea', sessionId, 'messages'];

type ChelseaContextValue = {
  state: ChatState;
  dispatch: Dispatch<ChatAction>;
  isSending: boolean;
  send: (text: string, options?: SendOptions) => void;
  /** A question or chip: "Talk to the team" asks for a person (the API's `talk_to_team`). */
  ask: (text: string) => void;
  /** Sends a failed message again. */
  retry: (localId: string) => void;
  /** Opens the chat; `questions` replace the popular ones on its home view (a blog post's). */
  open: (view?: ChatView, questions?: readonly string[]) => void;
  close: () => void;
  startNewChat: () => void;
};

const ChelseaContext = createContext<ChelseaContextValue | null>(null);

type SendInput = SendOptions & { localId: string; text: string; generation: number };

/**
 * The chat with Chelsea, above the layouts, so it carries on from page to page. Nothing is
 * stored: a reload starts a new chat.
 */
export function ChelseaProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, INITIAL_CHAT_STATE);
  // Read by the request functions, which outlive a render.
  const sessionRef = useRef<string | null>(null);
  const generationRef = useRef(0);
  const latestRef = useRef<string | null>(null);

  useEffect(() => {
    latestRef.current = latestAt(state.messages);
  }, [state.messages]);

  const sendMutation = useMutation({
    mutationFn: async ({ text, email, generation }: SendInput) => {
      const contact = email ? { email } : {};
      let sessionId = sessionRef.current;
      if (!sessionId) {
        sessionId = await startChat(contact);
        if (generation !== generationRef.current) return [];
        sessionRef.current = sessionId;
        dispatch({ type: 'session', sessionId });
      }
      return sendChatMessage(sessionId, text, contact);
    },
    onMutate: ({ localId, text, email, isHandoff }) =>
      dispatch({ type: 'sending', localId, text, sendOptions: { email, isHandoff } }),
    onSuccess: (replies, { localId, email, isHandoff, generation }) => {
      if (generation !== generationRef.current) return;
      dispatch({ type: 'sent', localId, replies, email, isHandoff });
    },
    onError: (error, { localId, generation }) => {
      if (generation !== generationRef.current) return;
      const problem = getErrorCode(error) === RATE_LIMITED ? 'rate_limited' : 'other';
      dispatch({ type: 'failed', localId, problem });
    },
  });

  const { sessionId } = state;
  useQuery({
    queryKey: chelseaQueryKey(sessionId),
    queryFn: async () => {
      const messages = await getChatMessages(sessionId ?? '', latestRef.current ?? undefined);
      // A new chat may have started while this was on its way.
      if (sessionRef.current === sessionId) dispatch({ type: 'polled', messages });
      return messages;
    },
    enabled: sessionId !== null,
    refetchInterval: POLL_INTERVAL_MS,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  function send(text: string, options: SendOptions = {}) {
    sendMutation.mutate({
      localId: crypto.randomUUID(),
      text,
      ...options,
      generation: generationRef.current,
    });
  }

  function retry(localId: string) {
    const failed = state.messages.find((message) => message.id === localId);
    if (!failed) return;
    dispatch({ type: 'remove', localId });
    send(failed.text, failed.sendOptions);
  }

  function startNewChat() {
    generationRef.current += 1;
    sessionRef.current = null;
    sendMutation.reset();
    dispatch({ type: 'reset' });
  }

  const value: ChelseaContextValue = {
    state,
    dispatch,
    isSending: isSending(state.messages),
    send,
    ask: (text) =>
      text === TALK_TO_TEAM_LABEL ? send(TALK_TO_TEAM_TEXT, { isHandoff: true }) : send(text),
    retry,
    open: (view, questions) => dispatch({ type: 'open', view, questions }),
    close: () => dispatch({ type: 'close' }),
    startNewChat,
  };

  return <ChelseaContext value={value}>{children}</ChelseaContext>;
}

export function useChelsea() {
  const value = use(ChelseaContext);
  if (!value) throw new Error('useChelsea must be used inside ChelseaProvider');
  return value;
}
