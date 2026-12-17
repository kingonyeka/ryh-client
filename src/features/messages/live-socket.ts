import { env } from '@/env';
import { refreshAccessToken } from '@/lib/api-client';
import { getAccessToken, subscribeToAccessToken } from '@/lib/auth';

import { liveEventSchema, type LiveEvent } from './schemas';

// Messages, live (references/api-reference.md → Live). Sending stays on the REST endpoints, so a
// dropped connection never loses a message.

const LIVE_URL = `${env.NEXT_PUBLIC_API_URL.replace(/^http/, 'ws')}/messages/live`;

/**
 * Why the server ends a connection: an error message, then a close code. The gateway can lose the
 * code (seen on staging: a plain drop, 40 s later), so either one is enough.
 */
const TOKEN_INVALID = { error: 'token_invalid', closeCode: 4401 };
const FORBIDDEN = { error: 'forbidden', closeCode: 4403 };

const FIRST_RETRY_MS = 1000;
const LONGEST_RETRY_MS = 30_000;

type LiveOptions = {
  onEvent: (event: Exclude<LiveEvent, { type: 'ready' | 'error' }>) => void;
  /** true once signed in; false when the connection drops. */
  onLive: (isLive: boolean) => void;
};

function parseEvent(data: unknown) {
  try {
    return liveEventSchema.safeParse(JSON.parse(String(data))).data;
  } catch {
    return undefined;
  }
}

/**
 * Keeps one connection open until `close()`: signs in (again whenever the token is refreshed) and
 * reconnects after a drop, waiting 1 s, then longer each time.
 */
export function openLiveMessages({ onEvent, onLive }: LiveOptions) {
  let socket: WebSocket | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let failures = 0;
  let isClosed = false;

  const send = (payload: Record<string, string>) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
  };
  const signIn = () => {
    const token = getAccessToken();
    if (token) send({ type: 'auth', token });
  };

  function connect() {
    if (isClosed) return;
    socket = new WebSocket(LIVE_URL);
    socket.onopen = signIn;
    socket.onmessage = ({ data }: MessageEvent<unknown>) => {
      const event = parseEvent(data);
      if (event?.type === 'ready') {
        failures = 0;
        onLive(true);
      } else if (event?.type === 'error') {
        if (event.code === TOKEN_INVALID.error) handleEnd(TOKEN_INVALID.closeCode);
        else if (event.code === FORBIDDEN.error) handleEnd(FORBIDDEN.closeCode);
      } else if (event) {
        onEvent(event);
      }
    };
    socket.onclose = ({ code }: CloseEvent) => handleEnd(code);
  }

  function handleEnd(code: number) {
    if (isClosed || !socket) return;
    // Ended once: its own close, which may come much later, changes nothing.
    socket.onclose = null;
    socket.close();
    socket = undefined;
    onLive(false);
    if (code === TOKEN_INVALID.closeCode) void refreshThenReconnect();
    else if (code !== FORBIDDEN.closeCode) reconnectLater();
  }

  function reconnectLater() {
    if (isClosed) return;
    timer = setTimeout(connect, Math.min(FIRST_RETRY_MS * 2 ** failures, LONGEST_RETRY_MS));
    failures += 1;
  }

  async function refreshThenReconnect() {
    try {
      // null: signed out, so there's nothing to connect for.
      if ((await refreshAccessToken()) !== null) reconnectLater();
    } catch {
      reconnectLater();
    }
  }

  const unsubscribe = subscribeToAccessToken(signIn);
  // On the next tick, so React's development double-mount never opens a connection it drops.
  timer = setTimeout(connect);

  return {
    typing: (conversationId: string) => send({ type: 'typing', conversationId }),
    close: () => {
      isClosed = true;
      clearTimeout(timer);
      unsubscribe();
      socket?.close();
    },
  };
}
