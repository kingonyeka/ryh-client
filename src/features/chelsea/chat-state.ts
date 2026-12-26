import type { ChelseaButton, ChelseaMessage } from './schemas';

/** A message on screen: the API's, or the visitor's own while it is sent (or failed). */
export type ChatMessage = {
  id: string;
  from: ChelseaMessage['from'];
  name: string | null;
  text: string;
  buttons: ChelseaButton[];
  /** The server's time; null for the visitor's own messages (the API doesn't return them). */
  at: string | null;
  status: 'sending' | 'failed' | 'sent';
  /** Why it failed, when it did. */
  problem?: 'rate_limited' | 'other';
  /** How the visitor's own message was sent, so "Try again" sends it the same way. */
  sendOptions?: SendOptions;
};

export type SendOptions = {
  /** The email the visitor gave, sent with the message. */
  email?: string;
  /** "Talk to the team": the chat moves to the team once it's sent. */
  isHandoff?: boolean;
};

export type ChatView = 'home' | 'chat';
/** The greeting teaser (CW·01): waiting for its moment, on screen, or done for this visit. */
export type GreetingTeaser = 'waiting' | 'showing' | 'done';

export type ChatState = {
  /** Kept in memory only: a reload starts a new chat (the API asks for that). */
  sessionId: string | null;
  messages: ChatMessage[];
  isOpen: boolean;
  view: ChatView;
  /**
   * The team has the chat (CW·07) from after this many messages: where "Passed to the Reclaim
   * team" goes. Null while Chelsea answers.
   */
  handoffAfter: number | null;
  /** The email the visitor gave, so the team can reply after they leave. */
  email: string | null;
  /** Replies that arrived while the chat was closed (CW·08 badge). */
  unread: number;
  /** The newest of those, shown as a teaser next to the closed button. */
  teaserMessageId: string | null;
  greeting: GreetingTeaser;
  /**
   * The page's own suggested questions (a blog post's "Ask Chelsea"), shown on the home view in
   * place of the popular ones. Null when the chat was opened from its button.
   */
  questions: readonly string[] | null;
  /** Bumped by "Start a new chat", so answers to the old chat are ignored. */
  generation: number;
};

export const INITIAL_CHAT_STATE: ChatState = {
  sessionId: null,
  messages: [],
  isOpen: false,
  view: 'home',
  handoffAfter: null,
  email: null,
  unread: 0,
  teaserMessageId: null,
  greeting: 'waiting',
  generation: 0,
  questions: null,
};

export type ChatAction =
  | { type: 'open'; view?: ChatView; questions?: readonly string[] }
  | { type: 'close' }
  | { type: 'view'; view: ChatView }
  | { type: 'sending'; localId: string; text: string; sendOptions: SendOptions }
  | { type: 'session'; sessionId: string }
  | {
      type: 'sent';
      localId: string;
      replies: ChelseaMessage[];
      email?: string;
      /** The visitor asked for the team ("Talk to the team"). */
      isHandoff?: boolean;
    }
  | { type: 'failed'; localId: string; problem: ChatMessage['problem'] }
  | { type: 'remove'; localId: string }
  | { type: 'polled'; messages: ChelseaMessage[] }
  | { type: 'greeting'; teaser: GreetingTeaser }
  | { type: 'hideTeaser' }
  | { type: 'reset' };

const fromApi = (message: ChelseaMessage): ChatMessage => ({ ...message, status: 'sent' });

/**
 * Adds the API's messages that aren't on screen yet. The visitor's own come back from the poll
 * too; they're already shown (sent from here), so they're skipped.
 */
function addNew(existing: ChatMessage[], incoming: ChelseaMessage[]) {
  const known = new Set(existing.map((message) => message.id));
  const added = incoming.filter((message) => message.from !== 'you' && !known.has(message.id));
  return { messages: [...existing, ...added.map(fromApi)], added };
}

const isReading = (state: ChatState) => state.isOpen && state.view === 'chat';

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'open': {
      const view = action.view ?? (state.messages.length > 0 ? 'chat' : 'home');
      const isRead = view === 'chat';
      return {
        ...state,
        isOpen: true,
        view,
        greeting: 'done',
        unread: isRead ? 0 : state.unread,
        teaserMessageId: null,
        questions: action.questions?.length ? action.questions : null,
      };
    }
    case 'close':
      return { ...state, isOpen: false };
    case 'view':
      return {
        ...state,
        view: action.view,
        unread: action.view === 'chat' ? 0 : state.unread,
      };
    case 'sending':
      return {
        ...state,
        view: 'chat',
        messages: [
          ...state.messages,
          {
            id: action.localId,
            from: 'you',
            name: null,
            text: action.text,
            buttons: [],
            at: null,
            status: 'sending',
            sendOptions: action.sendOptions,
          },
        ],
      };
    case 'session':
      return { ...state, sessionId: action.sessionId };
    case 'sent': {
      const marked = state.messages.map((message) =>
        message.id === action.localId ? { ...message, status: 'sent' as const } : message,
      );
      const { messages } = addNew(marked, action.replies);
      const handoffAfter = state.handoffAfter ?? (action.isHandoff ? messages.length : null);
      return { ...state, messages, handoffAfter, email: action.email ?? state.email };
    }
    case 'failed':
      return {
        ...state,
        messages: state.messages.map((message) =>
          message.id === action.localId
            ? { ...message, status: 'failed' as const, problem: action.problem }
            : message,
        ),
      };
    case 'remove':
      return {
        ...state,
        messages: state.messages.filter((message) => message.id !== action.localId),
      };
    case 'polled': {
      const { messages, added } = addNew(state.messages, action.messages);
      if (added.length === 0) return state;
      const firstTeam = messages.findIndex((message) => message.from === 'team');
      const handoffAfter = state.handoffAfter ?? (firstTeam === -1 ? null : firstTeam);
      if (isReading(state)) return { ...state, messages, handoffAfter };
      return {
        ...state,
        messages,
        handoffAfter,
        unread: state.unread + added.length,
        teaserMessageId: added.at(-1)?.id ?? state.teaserMessageId,
      };
    }
    case 'greeting':
      // Once done (opened or closed), it stays done for the rest of the visit.
      return state.greeting === 'done' ? state : { ...state, greeting: action.teaser };
    case 'hideTeaser':
      return { ...state, teaserMessageId: null };
    case 'reset':
      return {
        ...INITIAL_CHAT_STATE,
        isOpen: state.isOpen,
        view: 'chat',
        greeting: 'done',
        generation: state.generation + 1,
      };
  }
}

/** The newest server time on screen: the poll asks for what came after it. */
export function latestAt(messages: readonly ChatMessage[]) {
  return messages.reduce<string | null>(
    (latest, message) =>
      message.at !== null && (latest === null || message.at > latest) ? message.at : latest,
    null,
  );
}

export const isHandedOff = (state: ChatState) => state.handoffAfter !== null;

export const isSending = (messages: readonly ChatMessage[]) =>
  messages.some((message) => message.status === 'sending');

/** The message a reply teaser shows, if it's still on screen. */
export const teaserMessage = (state: ChatState) =>
  state.teaserMessageId === null
    ? undefined
    : state.messages.find((message) => message.id === state.teaserMessageId);
