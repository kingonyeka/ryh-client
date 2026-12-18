import type { ClassJoin } from '@/features/enrollment';

// The group class (MT·06), whatever runs it: Daily (class-call-daily.ts) or the backend's test
// room, where you're on your own. The screens only know this.

export type Classmate = {
  id: string;
  name: string;
  isHost: boolean;
  isYou: boolean;
  video?: MediaStreamTrack;
  audio?: MediaStreamTrack;
  /** Slides or a screen they're sharing. */
  screen?: MediaStreamTrack;
  isMuted: boolean;
  /** When their hand went up (ms), or null. */
  handSince: number | null;
  /** A reaction showing for a few seconds. */
  reaction?: string;
};

export type ChatMessage = {
  id: string;
  name: string;
  isHost: boolean;
  isYou: boolean;
  text: string;
  /** ms */
  at: number;
};

export type ClassState = {
  status: 'connecting' | 'joined' | 'reconnecting' | 'over' | 'failed';
  joinedAt?: number;
  /** The backend's test room: no one else will come. */
  isTest: boolean;
  isMicOn: boolean;
  isCameraOn: boolean;
  /** You first, then everyone else in the order they came. */
  people: Classmate[];
  speakerId?: string;
  recording: 'unknown' | 'on' | 'off';
  caption?: string;
  isConnectionWeak: boolean;
  messages: ChatMessage[];
};

export type ClassCall = {
  getState: () => ClassState;
  subscribe: (listener: () => void) => () => void;
  setMic: (isOn: boolean) => void;
  setCamera: (isOn: boolean) => void;
  setHand: (isUp: boolean) => void;
  react: (emoji: string) => void;
  sendChat: (text: string) => void;
  close: () => Promise<void>;
};

/** How they chose to come in (MT·05). */
export type ClassMedia = {
  stream: MediaStream | null;
  cameraId?: string;
  micId?: string;
  isMicOn: boolean;
  isCameraOn: boolean;
  name: string;
};

export const CLASS_CONNECTING: ClassState = {
  status: 'connecting',
  isTest: false,
  isMicOn: false,
  isCameraOn: false,
  people: [],
  recording: 'unknown',
  isConnectionWeak: false,
  messages: [],
};

/** A reaction stays this long. */
export const REACTION_MS = 4000;
export const YOU_ID = 'you';

export function createClassStore(initial: ClassState) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    update(patch: Partial<ClassState>) {
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** "Your hand is up · you're 2nd to speak": raised hands in the order they went up. */
export function handOrder(people: readonly Classmate[]) {
  return people
    .filter((person) => person.handSince !== null)
    .sort((a, b) => (a.handSince ?? 0) - (b.handSince ?? 0));
}

/** The backend's test room (no Daily account): you, your camera, and a chat with yourself. */
export function openTestClass({ stream, isMicOn, isCameraOn, name }: ClassMedia): ClassCall {
  const video = stream?.getVideoTracks()[0];
  const audio = stream?.getAudioTracks()[0];
  const me = {
    isMicOn: isMicOn && Boolean(audio),
    isCameraOn: isCameraOn && Boolean(video),
    handSince: null as number | null,
    reaction: undefined as string | undefined,
  };
  let counter = 0;
  const store = createClassStore({
    ...CLASS_CONNECTING,
    status: 'joined',
    joinedAt: Date.now(),
    isTest: true,
  });

  function refresh() {
    store.update({
      isMicOn: me.isMicOn,
      isCameraOn: me.isCameraOn,
      people: [
        {
          id: YOU_ID,
          name,
          isHost: false,
          isYou: true,
          video: me.isCameraOn ? video : undefined,
          isMuted: !me.isMicOn,
          handSince: me.handSince,
          reaction: me.reaction,
        },
      ],
    });
  }
  refresh();

  return {
    getState: store.getState,
    subscribe: store.subscribe,
    setMic(isOn) {
      if (!audio) return;
      audio.enabled = isOn;
      me.isMicOn = isOn;
      refresh();
    },
    setCamera(isOn) {
      if (!video) return;
      video.enabled = isOn;
      me.isCameraOn = isOn;
      refresh();
    },
    setHand(isUp) {
      me.handSince = isUp ? Date.now() : null;
      refresh();
    },
    react(emoji) {
      me.reaction = emoji;
      refresh();
      setTimeout(() => {
        me.reaction = undefined;
        refresh();
      }, REACTION_MS);
    },
    sendChat(text) {
      counter += 1;
      const message = {
        id: `test-${counter}`,
        name,
        isHost: false,
        isYou: true,
        text,
        at: Date.now(),
      };
      store.update({ messages: [...store.getState().messages, message] });
    },
    close: () => Promise.resolve(),
  };
}

const DAILY_HOST = '.daily.co';

function isDailyRoom(roomUrl: string) {
  try {
    return new URL(roomUrl).hostname.endsWith(DAILY_HOST);
  } catch {
    return false;
  }
}

export async function openClass(join: ClassJoin, media: ClassMedia): Promise<ClassCall> {
  if (!isDailyRoom(join.roomUrl)) return openTestClass(media);
  // Loaded only when a real class starts, so no other page carries it.
  const { openDailyClass } = await import('./class-call-daily');
  return openDailyClass(join, media);
}
