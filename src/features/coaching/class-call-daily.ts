import Daily, { type DailyCall, type DailyParticipant } from '@daily-co/daily-js';

import type { ClassJoin } from '@/features/enrollment';

import {
  CLASS_CONNECTING,
  createClassStore,
  REACTION_MS,
  YOU_ID,
  type ClassCall,
  type ClassMedia,
  type ClassState,
  type Classmate,
} from './class-call';

const CAPTION_MS = 6000;
const MAX_CHAT = 200;
// Errors that mean the class's room is finished, rather than a connection problem.
const ROOM_CLOSED = new Set(['ejected', 'exp-room', 'exp-token', 'no-room']);

/** What classmates send each other (Daily app messages: not kept after the class). */
type ClassMessage =
  | { kind: 'chat'; text: string }
  | { kind: 'hand'; isUp: boolean }
  | { kind: 'react'; emoji: string };

function isClassMessage(data: unknown): data is ClassMessage {
  if (typeof data !== 'object' || data === null || !('kind' in data)) return false;
  const { kind } = data as { kind: unknown };
  return kind === 'chat' || kind === 'hand' || kind === 'react';
}

/** Daily allows one call at a time, so a new one waits for the last to close. */
let closing: Promise<void> = Promise.resolve();

const liveTrack = (person: DailyParticipant, kind: 'audio' | 'video' | 'screenVideo') => {
  const track = person.tracks[kind];
  return track.state === 'playable' ? track.persistentTrack : undefined;
};

/** Joins the class's Daily room with the member's own token (call object mode). */
export async function openDailyClass(
  { roomUrl, token }: ClassJoin,
  { stream, cameraId, micId, isMicOn, isCameraOn, name }: ClassMedia,
): Promise<ClassCall> {
  await closing;

  const call: DailyCall = Daily.createCallObject({ dailyConfig: { avoidEval: true } });
  const store = createClassStore(CLASS_CONNECTING);
  const hands = new Map<string, number>();
  const reactions = new Map<string, string>();
  let speakerId: string | undefined;
  let captionTimer: ReturnType<typeof setTimeout> | undefined;
  let isClosed = false;
  let counter = 0;

  function classmate(person: DailyParticipant): Classmate {
    const id = person.local ? YOU_ID : person.session_id;
    return {
      id,
      name: person.local ? name : person.user_name || 'Classmate',
      isHost: Boolean(person.owner),
      isYou: person.local,
      video: liveTrack(person, 'video'),
      audio: person.local ? undefined : liveTrack(person, 'audio'),
      screen: liveTrack(person, 'screenVideo'),
      isMuted: person.tracks.audio.state !== 'playable' && person.tracks.audio.state !== 'sendable',
      handSince: hands.get(id) ?? null,
      reaction: reactions.get(id),
    };
  }

  function refresh(extra: Partial<ClassState> = {}) {
    const { local, ...others } = call.participants();
    const people = [local, ...Object.values(others)]
      .filter((person): person is DailyParticipant => Boolean(person))
      .map(classmate);
    store.update({
      isMicOn: call.localAudio(),
      isCameraOn: call.localVideo(),
      people,
      speakerId,
      ...extra,
    });
  }

  function end(status: 'over' | 'failed') {
    if (!isClosed) store.update({ status });
  }

  function show(fromId: string, message: ClassMessage) {
    const person = fromId === YOU_ID ? call.participants().local : call.participants()[fromId];
    if (message.kind === 'chat') {
      counter += 1;
      const messages = [
        ...store.getState().messages,
        {
          id: `${fromId}-${counter}`,
          name: fromId === YOU_ID ? name : person?.user_name || 'Classmate',
          isHost: Boolean(person?.owner),
          isYou: fromId === YOU_ID,
          text: message.text,
          at: Date.now(),
        },
      ].slice(-MAX_CHAT);
      return store.update({ messages });
    }
    if (message.kind === 'hand') {
      if (message.isUp) hands.set(fromId, Date.now());
      else hands.delete(fromId);
    } else {
      reactions.set(fromId, message.emoji);
      setTimeout(() => {
        reactions.delete(fromId);
        refresh();
      }, REACTION_MS);
    }
    return refresh();
  }

  function send(message: ClassMessage, to = '*') {
    call.sendAppMessage(message, to);
    if (to === '*') show(YOU_ID, message);
  }

  call
    .on('joined-meeting', () => {
      // Daily has opened the devices itself: the preview can let go of them.
      stream?.getTracks().forEach((track) => track.stop());
      refresh({ status: 'joined', joinedAt: Date.now() });
    })
    .on('participant-joined', ({ participant }) => {
      // Newcomers learn whose hand is already up.
      if (hands.has(YOU_ID))
        call.sendAppMessage({ kind: 'hand', isUp: true }, participant.session_id);
      refresh();
    })
    .on('participant-updated', () => refresh())
    .on('participant-left', ({ participant }) => {
      hands.delete(participant.session_id);
      refresh();
    })
    .on('track-started', () => refresh())
    .on('track-stopped', () => refresh())
    .on('active-speaker-change', ({ activeSpeaker }) => {
      speakerId = activeSpeaker.peerId;
      refresh();
    })
    .on('app-message', ({ data, fromId }) => {
      if (isClassMessage(data)) show(fromId, data);
    })
    .on('recording-started', () => store.update({ recording: 'on' }))
    .on('recording-stopped', () => store.update({ recording: 'off' }))
    .on('transcription-message', ({ text }) => {
      clearTimeout(captionTimer);
      captionTimer = setTimeout(() => store.update({ caption: undefined }), CAPTION_MS);
      store.update({ caption: text });
    })
    .on('network-quality-change', ({ networkState }) =>
      store.update({ isConnectionWeak: networkState === 'warning' || networkState === 'bad' }),
    )
    .on('network-connection', ({ type, event }) => {
      if (type !== 'signaling' || store.getState().status === 'connecting') return;
      if (event === 'interrupted') store.update({ status: 'reconnecting' });
      if (event === 'connected') store.update({ status: 'joined' });
    })
    .on('error', ({ error }) => end(error && ROOM_CLOSED.has(error.type) ? 'over' : 'failed'))
    .on('left-meeting', () => {
      const { status } = store.getState();
      if (status === 'joined' || status === 'reconnecting') end('over');
    });

  void call
    .join({
      url: roomUrl,
      token,
      userName: name,
      videoSource: cameraId ?? true,
      audioSource: micId ?? true,
      startVideoOff: !isCameraOn,
      startAudioOff: !isMicOn,
    })
    .catch(() => {
      if (store.getState().status === 'connecting') end('failed');
    });

  return {
    getState: store.getState,
    subscribe: store.subscribe,
    setMic: (isOn) => void call.setLocalAudio(isOn),
    setCamera: (isOn) => void call.setLocalVideo(isOn),
    setHand: (isUp) => send({ kind: 'hand', isUp }),
    react: (emoji) => send({ kind: 'react', emoji }),
    sendChat: (text) => send({ kind: 'chat', text }),
    close() {
      isClosed = true;
      clearTimeout(captionTimer);
      closing = call
        .leave()
        .catch(() => undefined)
        .then(() => call.destroy())
        .catch(() => undefined);
      return closing;
    },
  };
}
