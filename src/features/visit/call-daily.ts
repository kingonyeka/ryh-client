import Daily, { type DailyCall, type DailyParticipant } from '@daily-co/daily-js';

import { CONNECTING, createStore, type Call, type CallMedia, type CallState } from './call';
import type { JoinDetails } from './schemas';

const CAPTION_MS = 6000;
/** Daily's lowest video quality. */
const LOWEST_LAYER = 0;

// Errors that mean the visit's room is finished, rather than a connection problem.
const ROOM_CLOSED = new Set(['ejected', 'exp-room', 'exp-token', 'no-room']);

/** Daily allows one call at a time, so a new one waits for the last to close. */
let closing: Promise<void> = Promise.resolve();

const liveTrack = (participant: DailyParticipant, kind: 'audio' | 'video') => {
  const track = participant.tracks[kind];
  return track.state === 'playable' ? track.persistentTrack : undefined;
};

/** Dr. Dieter joins as the room's owner; failing that, whoever else is there. */
function findDoctor(call: DailyCall) {
  const { local: _, ...others } = call.participants();
  const people = Object.values(others);
  return people.find((person) => person.owner) ?? people[0];
}

/** Joins the Daily room with the person's own token (@daily-co/daily-js, call object mode). */
export async function openDailyCall(
  { roomUrl, token }: JoinDetails,
  { stream, cameraId, micId, isMicOn, isCameraOn }: CallMedia,
): Promise<Call> {
  await closing;

  const call = Daily.createCallObject({
    // Daily's own code then loads as a normal script, without needing eval.
    dailyConfig: { avoidEval: true },
  });
  const store = createStore(CONNECTING);
  let speakerId: string | undefined;
  let captionTimer: ReturnType<typeof setTimeout> | undefined;
  let isClosed = false;

  function refresh(extra: Partial<CallState> = {}) {
    const local = call.participants().local;
    const doctor = findDoctor(call);
    store.update({
      isMicOn: call.localAudio(),
      isCameraOn: call.localVideo(),
      localVideo: local && liveTrack(local, 'video'),
      doctor: doctor && {
        video: liveTrack(doctor, 'video'),
        audio: liveTrack(doctor, 'audio'),
        isMuted: doctor.tracks.audio.state === 'off',
        isSpeaking: doctor.session_id === speakerId,
      },
      ...extra,
    });
  }

  function end(status: 'over' | 'failed') {
    if (!isClosed) store.update({ status });
  }

  call
    .on('joined-meeting', () => {
      // Daily has opened the devices itself: the preview can let go of them.
      stream?.getTracks().forEach((track) => track.stop());
      refresh({ status: 'joined', joinedAt: Date.now() });
    })
    .on('participant-joined', () => refresh())
    .on('participant-updated', () => refresh())
    .on('participant-left', () => refresh())
    .on('track-started', () => refresh())
    .on('track-stopped', () => refresh())
    .on('active-speaker-change', ({ activeSpeaker }) => {
      speakerId = activeSpeaker.peerId;
      refresh();
    })
    .on('recording-started', () => store.update({ recording: 'on' }))
    .on('recording-stopped', () => store.update({ recording: 'off' }))
    .on('transcription-started', () => store.update({ isTranscribing: true }))
    .on('transcription-stopped', () => store.update({ isTranscribing: false, caption: undefined }))
    .on('transcription-message', ({ text }) => {
      clearTimeout(captionTimer);
      captionTimer = setTimeout(() => store.update({ caption: undefined }), CAPTION_MS);
      store.update({ isTranscribing: true, caption: text });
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
      // After an error Daily leaves too: keep what the error said.
      const { status } = store.getState();
      if (status === 'joined' || status === 'reconnecting') end('over');
    });

  // Not awaited: the screen shows "connecting" meanwhile, and errors also arrive as events.
  void call
    .join({
      url: roomUrl,
      token,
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
    dropVideo() {
      call.setLocalVideo(false);
      void call.updateReceiveSettings({ '*': { video: { layer: LOWEST_LAYER } } });
    },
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
