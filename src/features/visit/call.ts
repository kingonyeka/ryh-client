import type { JoinDetails } from './schemas';

// The call, whatever runs it: Daily (call-daily.ts) or a test room without video (below). The
// screens only know this.

export type CallState = {
  /** "over": the room closed, or Dr. Dieter ended the call. "failed": it couldn't connect. */
  status: 'connecting' | 'joined' | 'reconnecting' | 'over' | 'failed';
  /** When this person joined (ms). */
  joinedAt?: number;
  /** A test room: there's no video to show. */
  isTest: boolean;
  isMicOn: boolean;
  isCameraOn: boolean;
  localVideo?: MediaStreamTrack;
  /** Dr. Dieter, once he's in the room. */
  doctor?: {
    video?: MediaStreamTrack;
    audio?: MediaStreamTrack;
    isMuted: boolean;
    isSpeaking: boolean;
  };
  /** Unknown until Daily says a recording started or stopped. */
  recording: 'unknown' | 'on' | 'off';
  /** The AI notetaker is transcribing: captions come from it. */
  isTranscribing: boolean;
  caption?: string;
  isConnectionWeak: boolean;
};

export type Call = {
  getState: () => CallState;
  subscribe: (listener: () => void) => () => void;
  setMic: (isOn: boolean) => void;
  setCamera: (isOn: boolean) => void;
  /** Less data on a weak connection. */
  dropVideo: () => void;
  close: () => Promise<void>;
};

/** How the person chose to come in. */
export type CallMedia = {
  /** The preview, which the call takes over from. */
  stream: MediaStream | null;
  cameraId?: string;
  micId?: string;
  isMicOn: boolean;
  isCameraOn: boolean;
};

export const CONNECTING: CallState = {
  status: 'connecting',
  isTest: false,
  isMicOn: false,
  isCameraOn: false,
  recording: 'unknown',
  isTranscribing: false,
  isConnectionWeak: false,
};

/** Holds the state and tells the screens when it changes. */
export function createStore(initial: CallState) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    update(patch: Partial<CallState>) {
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

/** Staging and local rooms (`provider: "fake"`): everything but the other person. */
export function openTestCall({ stream, isMicOn, isCameraOn }: CallMedia): Call {
  const video = stream?.getVideoTracks()[0];
  const audio = stream?.getAudioTracks()[0];
  const store = createStore({
    ...CONNECTING,
    status: 'joined',
    joinedAt: Date.now(),
    isTest: true,
    isMicOn: isMicOn && Boolean(audio),
    isCameraOn: isCameraOn && Boolean(video),
    localVideo: isCameraOn ? video : undefined,
  });

  return {
    getState: store.getState,
    subscribe: store.subscribe,
    setMic(isOn) {
      if (!audio) return;
      audio.enabled = isOn;
      store.update({ isMicOn: isOn });
    },
    setCamera(isOn) {
      if (!video) return;
      video.enabled = isOn;
      store.update({ isCameraOn: isOn, localVideo: isOn ? video : undefined });
    },
    dropVideo: () => undefined,
    close: () => Promise.resolve(),
  };
}

const DAILY = 'daily';

export async function openCall(join: JoinDetails, media: CallMedia): Promise<Call> {
  if (join.provider !== DAILY) return openTestCall(media);
  // Loaded only when a real call starts, so no other page carries it.
  const { openDailyCall } = await import('./call-daily');
  return openDailyCall(join, media);
}
