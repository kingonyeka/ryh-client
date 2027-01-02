import { isTopic, type Topic } from './topics';

export const MESSAGES_HREF = '/messages';
const NEW_PARAM = 'new';
const TOPIC_PARAM = 'topic';
/** The one open beside the inbox on wide screens. */
export const CONVERSATION_PARAM = 'conversation';

export const conversationHref = (id: string) => `${MESSAGES_HREF}/${encodeURIComponent(id)}`;

export const besideInboxHref = (id: string) =>
  `${MESSAGES_HREF}?${new URLSearchParams({ [CONVERSATION_PARAM]: id })}`;

/** Messages with "New message" open and its topic picked. */
export const newMessageHref = (topic: Topic) =>
  `${MESSAGES_HREF}?${new URLSearchParams({ [NEW_PARAM]: '1', [TOPIC_PARAM]: topic })}`;

/** The topic to start with, or undefined when the address doesn't ask for a new message. */
export function newMessageTopic(params: URLSearchParams): Topic | undefined {
  if (!params.has(NEW_PARAM)) return undefined;
  const topic = params.get(TOPIC_PARAM);
  return isTopic(topic) ? topic : 'consultation';
}

/**
 * Whether the page at `pathname` already shows what a notification's `link` is about: that
 * conversation, or the inbox, which moves it to the top.
 */
export const isMessageOnScreen = (link: string, pathname: string) =>
  link.startsWith(`${MESSAGES_HREF}/`) && (pathname === link || pathname === MESSAGES_HREF);
