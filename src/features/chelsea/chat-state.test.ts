import {
  chatReducer,
  INITIAL_CHAT_STATE,
  isHandedOff,
  isSending,
  latestAt,
  teaserMessage,
  type ChatState,
} from './chat-state';
import { makeChelseaMessage, makeTeamMessage } from './test-data';

const REPLY = makeChelseaMessage({ id: 'r1', at: '2026-12-23T15:00:01.000Z' });

/** A chat where the visitor asked one thing and Chelsea answered. */
function chatted(state: Partial<ChatState> = {}): ChatState {
  let next = chatReducer(
    { ...INITIAL_CHAT_STATE, ...state },
    { type: 'sending', localId: 'l1', text: 'I crave sugar', sendOptions: {} },
  );
  next = chatReducer(next, { type: 'session', sessionId: 's1' });
  return chatReducer(next, { type: 'sent', localId: 'l1', replies: [REPLY] });
}

describe('chatReducer', () => {
  it('opens on Home until there is a chat, then on the conversation', () => {
    expect(chatReducer(INITIAL_CHAT_STATE, { type: 'open' })).toMatchObject({
      isOpen: true,
      view: 'home',
      greeting: 'done',
    });
    expect(chatReducer({ ...chatted(), isOpen: false }, { type: 'open' }).view).toBe('chat');
    expect(chatReducer(INITIAL_CHAT_STATE, { type: 'close' }).isOpen).toBe(false);
  });

  it('keeps a page’s own questions only for the opening that brought them', () => {
    const fromPost = chatReducer(INITIAL_CHAT_STATE, {
      type: 'open',
      view: 'home',
      questions: ['What is a normal A1c?'],
    });
    expect(fromPost.questions).toEqual(['What is a normal A1c?']);

    expect(chatReducer(fromPost, { type: 'open' }).questions).toBeNull();
    expect(chatReducer(INITIAL_CHAT_STATE, { type: 'open', questions: [] }).questions).toBeNull();
  });

  it('shows the visitor’s message at once and adds Chelsea’s replies once sent', () => {
    const sending = chatReducer(INITIAL_CHAT_STATE, {
      type: 'sending',
      localId: 'l1',
      text: 'Hello',
      sendOptions: { email: 'test@example.com' },
    });
    expect(sending.view).toBe('chat');
    expect(isSending(sending.messages)).toBe(true);
    expect(sending.messages[0]).toMatchObject({ from: 'you', text: 'Hello', at: null });

    const sent = chatReducer(sending, {
      type: 'sent',
      localId: 'l1',
      replies: [REPLY],
      email: 'test@example.com',
    });
    expect(isSending(sent.messages)).toBe(false);
    expect(sent.messages.map((message) => message.id)).toEqual(['l1', 'r1']);
    expect(sent.email).toBe('test@example.com');
    expect(isHandedOff(sent)).toBe(false);
  });

  it('marks a failed message, and takes it away to send it again', () => {
    const sending = chatReducer(INITIAL_CHAT_STATE, {
      type: 'sending',
      localId: 'l1',
      text: 'Hello',
      sendOptions: {},
    });
    const failed = chatReducer(sending, { type: 'failed', localId: 'l1', problem: 'rate_limited' });
    expect(failed.messages[0]).toMatchObject({ status: 'failed', problem: 'rate_limited' });
    expect(chatReducer(failed, { type: 'remove', localId: 'l1' }).messages).toEqual([]);
  });

  it('moves the chat to the team after "Talk to the team", below Chelsea’s answer', () => {
    let state = chatted();
    state = chatReducer(state, {
      type: 'sending',
      localId: 'l2',
      text: 'Can I talk to someone?',
      sendOptions: { isHandoff: true },
    });
    state = chatReducer(state, {
      type: 'sent',
      localId: 'l2',
      replies: [makeChelseaMessage({ id: 'r2', at: '2026-12-23T15:00:03.000Z' })],
      isHandoff: true,
    });
    expect(state.handoffAfter).toBe(4);
    expect(isHandedOff(state)).toBe(true);
  });

  it('adds new messages from the poll once, skipping the visitor’s own', () => {
    const state = chatReducer(
      { ...chatted(), isOpen: true, view: 'chat' },
      {
        type: 'polled',
        messages: [
          makeChelseaMessage({ id: 'server-you', from: 'you', name: null, text: 'I crave sugar' }),
          REPLY,
        ],
      },
    );
    expect(state.messages.map((message) => message.id)).toEqual(['l1', 'r1']);
  });

  it('hands off where the first team reply lands, without counting it while it is read', () => {
    const reading = { ...chatted(), isOpen: true, view: 'chat' as const };
    const state = chatReducer(reading, { type: 'polled', messages: [makeTeamMessage()] });
    expect(state.handoffAfter).toBe(2);
    expect(state.unread).toBe(0);
    expect(teaserMessage(state)).toBeUndefined();
  });

  it('counts replies that arrive while the chat is closed and teases the newest', () => {
    const closed = chatted();
    const first = chatReducer(closed, { type: 'polled', messages: [makeTeamMessage()] });
    const second = chatReducer(first, {
      type: 'polled',
      messages: [makeTeamMessage({ id: 'msg-team-2', text: 'Dr. Dieter says yes.' })],
    });
    expect(second.unread).toBe(2);
    expect(teaserMessage(second)?.text).toBe('Dr. Dieter says yes.');
    // Nothing new: nothing changes.
    expect(chatReducer(second, { type: 'polled', messages: [] })).toBe(second);

    const hidden = chatReducer(second, { type: 'hideTeaser' });
    expect(teaserMessage(hidden)).toBeUndefined();
    expect(hidden.unread).toBe(2);

    const opened = chatReducer(second, { type: 'open', view: 'chat' });
    expect(opened.unread).toBe(0);
    expect(opened.teaserMessageId).toBeNull();
  });

  it('keeps unread replies on Home and clears them on the conversation', () => {
    const unread = chatReducer(chatted(), { type: 'polled', messages: [makeTeamMessage()] });
    const home = chatReducer(unread, { type: 'open', view: 'home' });
    expect(home.unread).toBe(1);
    expect(chatReducer(home, { type: 'view', view: 'home' }).unread).toBe(1);
    expect(chatReducer(home, { type: 'view', view: 'chat' }).unread).toBe(0);
  });

  it('shows the greeting teaser once: done stays done', () => {
    const showing = chatReducer(INITIAL_CHAT_STATE, { type: 'greeting', teaser: 'showing' });
    expect(showing.greeting).toBe('showing');
    const done = chatReducer(showing, { type: 'greeting', teaser: 'done' });
    expect(chatReducer(done, { type: 'greeting', teaser: 'showing' }).greeting).toBe('done');
  });

  it('starts a new chat in the open panel', () => {
    const reset = chatReducer(
      { ...chatted(), isOpen: true, email: 'test@example.com' },
      { type: 'reset' },
    );
    expect(reset).toMatchObject({
      sessionId: null,
      messages: [],
      isOpen: true,
      view: 'chat',
      email: null,
      handoffAfter: null,
      generation: 1,
    });
  });
});

describe('latestAt', () => {
  it('is the newest server time, ignoring the visitor’s unsent messages', () => {
    expect(latestAt([])).toBeNull();
    expect(latestAt(chatted().messages)).toBe('2026-12-23T15:00:01.000Z');
  });
});
