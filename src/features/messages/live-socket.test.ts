import { refreshAccessToken } from '@/lib/api-client';
import { setAccessToken } from '@/lib/auth';

import { openLiveMessages } from './live-socket';
import { makeMessage } from './test-data';

jest.mock('@/env', () => ({ env: { NEXT_PUBLIC_API_URL: 'https://api.test/v1' } }));
jest.mock('@/lib/api-client', () => ({ refreshAccessToken: jest.fn() }));

class FakeSocket {
  static readonly OPEN = 1;
  static all: FakeSocket[] = [];
  readyState = 0;
  sent: unknown[] = [];
  onopen?: () => void;
  onmessage?: (event: { data: unknown }) => void;
  onclose?: ((event: { code: number }) => void) | null;
  constructor(readonly url: string) {
    FakeSocket.all.push(this);
  }
  send(text: string) {
    this.sent.push(JSON.parse(text));
  }
  close = jest.fn();
  open() {
    this.readyState = FakeSocket.OPEN;
    this.onopen?.();
  }
  receive(payload: unknown) {
    this.onmessage?.({ data: typeof payload === 'string' ? payload : JSON.stringify(payload) });
  }
  drop(code = 1006) {
    this.readyState = 3;
    this.onclose?.({ code });
  }
}

const RealWebSocket = globalThis.WebSocket;
const newest = () => FakeSocket.all.at(-1)!;

function start() {
  const onEvent = jest.fn();
  const onLive = jest.fn();
  const live = openLiveMessages({ onEvent, onLive });
  jest.advanceTimersByTime(0);
  return { live, onEvent, onLive };
}

describe('openLiveMessages', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    FakeSocket.all = [];
    globalThis.WebSocket = FakeSocket as unknown as typeof WebSocket;
    setAccessToken('token-1');
    jest.mocked(refreshAccessToken).mockReset();
  });
  afterEach(() => {
    jest.useRealTimers();
    globalThis.WebSocket = RealWebSocket;
    setAccessToken(null);
  });

  it('signs in with a message, never in the address, and again with a new token', () => {
    const { live, onLive } = start();
    expect(newest().url).toBe('wss://api.test/v1/messages/live');

    newest().open();
    expect(newest().sent).toEqual([{ type: 'auth', token: 'token-1' }]);
    newest().receive({ type: 'ready', you: { type: 'patient', id: 'u-1' } });
    expect(onLive).toHaveBeenLastCalledWith(true);

    setAccessToken('token-2');
    expect(newest().sent.at(-1)).toEqual({ type: 'auth', token: 'token-2' });
    live.close();
    setAccessToken('token-3');
    expect(newest().sent).toHaveLength(2);
    expect(newest().close).toHaveBeenCalled();
  });

  it('passes on what it knows and ignores the rest', () => {
    const { live, onEvent } = start();
    newest().open();

    const event = { type: 'message.created', conversationId: 'c-1', message: makeMessage() };
    newest().receive({ ...event, unread: 1 });
    newest().receive({ type: 'conversation.updated', conversation: {} });
    newest().receive({ type: 'error', code: 'bad_message' });
    newest().receive('not json');

    expect(onEvent.mock.calls).toEqual([[event]]);
    live.typing('c-1');
    expect(newest().sent.at(-1)).toEqual({ type: 'typing', conversationId: 'c-1' });
    live.close();
  });

  it('reconnects after 1 s, then longer, and starts over once it is back', () => {
    const { live, onLive } = start();
    newest().drop();
    expect(onLive).toHaveBeenLastCalledWith(false);
    jest.advanceTimersByTime(999);
    expect(FakeSocket.all).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(FakeSocket.all).toHaveLength(2);

    newest().drop();
    jest.advanceTimersByTime(1999);
    expect(FakeSocket.all).toHaveLength(2);
    jest.advanceTimersByTime(1);
    expect(FakeSocket.all).toHaveLength(3);

    newest().open();
    newest().receive({ type: 'ready' });
    newest().drop();
    jest.advanceTimersByTime(1000);
    expect(FakeSocket.all).toHaveLength(4);
    live.close();
  });

  it('gets a new token when the old one is refused', async () => {
    jest.mocked(refreshAccessToken).mockResolvedValueOnce('token-2');
    const { live } = start();
    newest().drop(4401);
    await jest.advanceTimersByTimeAsync(1000);
    expect(FakeSocket.all).toHaveLength(2);

    // The refresh itself failing isn't the end either.
    jest.mocked(refreshAccessToken).mockRejectedValueOnce(new Error('offline'));
    newest().drop(4401);
    await jest.advanceTimersByTimeAsync(2000);
    expect(FakeSocket.all).toHaveLength(3);
    live.close();
  });

  it('goes by the error message when the gateway loses the closing code', async () => {
    jest.mocked(refreshAccessToken).mockResolvedValue('token-2');
    const { live, onLive } = start();
    const first = newest();
    first.open();
    first.receive({ type: 'error', code: 'token_invalid' });
    expect(onLive).toHaveBeenLastCalledWith(false);
    await jest.advanceTimersByTimeAsync(1000);
    expect(refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(FakeSocket.all).toHaveLength(2);

    // The old connection's own close, 40 s later, doesn't open a third.
    first.drop();
    await jest.advanceTimersByTimeAsync(5000);
    expect(FakeSocket.all).toHaveLength(2);

    newest().receive({ type: 'error', code: 'forbidden' });
    await jest.advanceTimersByTimeAsync(60_000);
    expect(FakeSocket.all).toHaveLength(2);
    live.close();
  });

  it('stops when signed out, not allowed, or closed', async () => {
    jest.mocked(refreshAccessToken).mockResolvedValue(null);
    const first = start();
    newest().drop(4401);
    await jest.advanceTimersByTimeAsync(60_000);
    expect(FakeSocket.all).toHaveLength(1);
    first.live.close();

    const second = start();
    newest().drop(4403);
    await jest.advanceTimersByTimeAsync(60_000);
    expect(FakeSocket.all).toHaveLength(2);
    second.live.close();

    const third = start();
    third.live.close();
    newest().drop();
    await jest.advanceTimersByTimeAsync(60_000);
    expect(FakeSocket.all).toHaveLength(3);
  });

  it('waits for a token before signing in', () => {
    setAccessToken(null);
    const { live } = start();
    newest().open();
    expect(newest().sent).toEqual([]);
    setAccessToken('token-1');
    expect(newest().sent).toEqual([{ type: 'auth', token: 'token-1' }]);
    live.close();
  });
});
