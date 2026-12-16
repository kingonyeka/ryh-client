import Daily from '@daily-co/daily-js';

import { openTestCall, type CallMedia } from './call';
import { openDailyCall } from './call-daily';

jest.mock('@daily-co/daily-js', () => ({
  __esModule: true,
  default: { createCallObject: jest.fn() },
}));

const JOIN = { provider: 'daily', roomUrl: 'https://ryh.daily.co/ryh-bk-1', token: 'tok' };

const track = (kind: string) => ({ kind, enabled: true, stop: jest.fn() });
const playing = (name: string) => ({ state: 'playable', persistentTrack: name });
const off = { state: 'off' };

/** A Daily call object: handlers by event, and participants a test can change. */
function makeDaily() {
  const handlers: Record<string, (event: unknown) => void> = {};
  const daily = {
    on: jest.fn(),
    join: jest.fn(() => Promise.resolve()),
    leave: jest.fn(() => Promise.resolve()),
    destroy: jest.fn(() => Promise.resolve()),
    participants: jest.fn<Record<string, unknown>, []>(() => ({
      local: { tracks: { audio: playing('my-audio'), video: playing('my-video') } },
    })),
    localAudio: jest.fn(() => true),
    localVideo: jest.fn(() => true),
    setLocalAudio: jest.fn(),
    setLocalVideo: jest.fn(),
    updateReceiveSettings: jest.fn(() => Promise.resolve()),
  };
  daily.on.mockImplementation((event: string, handler: (event: unknown) => void) => {
    handlers[event] = handler;
    return daily;
  });
  jest.mocked(Daily.createCallObject).mockReturnValue(daily as never);
  return { daily, emit: (event: string, data: unknown = {}) => handlers[event]?.(data) };
}

function makeMedia(overrides: Partial<CallMedia> = {}) {
  const tracks = [track('video'), track('audio')];
  const stream = {
    getTracks: () => tracks,
    getVideoTracks: () => [tracks[0]],
    getAudioTracks: () => [tracks[1]],
  } as unknown as MediaStream;
  return { tracks, media: { stream, isMicOn: true, isCameraOn: true, ...overrides } };
}

beforeEach(() => jest.clearAllMocks());

describe('openDailyCall', () => {
  it('joins with the token and the devices chosen, without eval', async () => {
    const { daily } = makeDaily();
    const { media } = makeMedia({ cameraId: 'cam-2', isMicOn: false });

    const call = await openDailyCall(JOIN, media);

    expect(Daily.createCallObject).toHaveBeenCalledWith({ dailyConfig: { avoidEval: true } });
    expect(daily.join).toHaveBeenCalledWith({
      url: JOIN.roomUrl,
      token: 'tok',
      videoSource: 'cam-2',
      audioSource: true,
      startVideoOff: false,
      startAudioOff: true,
    });
    expect(call.getState().status).toBe('connecting');
  });

  it('takes over from the preview once joined, and follows Dr. Dieter', async () => {
    const { daily, emit } = makeDaily();
    const { media, tracks } = makeMedia();
    const call = await openDailyCall(JOIN, media);
    const onChange = jest.fn();
    const unsubscribe = call.subscribe(onChange);

    emit('joined-meeting');
    expect(tracks.every(({ stop }) => stop.mock.calls.length === 1)).toBe(true);
    expect(call.getState()).toMatchObject({ status: 'joined', localVideo: 'my-video' });
    expect(call.getState().doctor).toBeUndefined();

    daily.participants.mockReturnValue({
      local: { tracks: { audio: off, video: off } },
      guest: { session_id: 'g', owner: false, tracks: { audio: off, video: off } },
      doctor: {
        session_id: 'd',
        owner: true,
        tracks: { audio: playing('his-audio'), video: off },
      },
    });
    emit('participant-joined');
    emit('active-speaker-change', { activeSpeaker: { peerId: 'd' } });
    expect(call.getState().doctor).toEqual({
      audio: 'his-audio',
      video: undefined,
      isMuted: false,
      isSpeaking: true,
    });
    for (const event of [
      'participant-updated',
      'participant-left',
      'track-started',
      'track-stopped',
    ]) {
      emit(event);
    }
    expect(onChange).toHaveBeenCalledTimes(7);
    unsubscribe();
    emit('participant-left');
    expect(onChange).toHaveBeenCalledTimes(7);
  });

  it('says when a recording, the notetaker or a weak connection starts and stops', async () => {
    jest.useFakeTimers();
    const { emit } = makeDaily();
    const call = await openDailyCall(JOIN, makeMedia().media);
    const { getState } = call;

    expect(getState().recording).toBe('unknown');
    emit('recording-started');
    expect(getState().recording).toBe('on');
    emit('recording-stopped');
    expect(getState().recording).toBe('off');

    emit('transcription-started');
    emit('transcription-message', { text: 'How did you sleep?' });
    expect(getState()).toMatchObject({ isTranscribing: true, caption: 'How did you sleep?' });
    jest.advanceTimersByTime(6000);
    expect(getState().caption).toBeUndefined();
    emit('transcription-stopped');
    expect(getState().isTranscribing).toBe(false);

    emit('network-quality-change', { networkState: 'bad' });
    expect(getState().isConnectionWeak).toBe(true);
    emit('network-quality-change', { networkState: 'good' });
    expect(getState().isConnectionWeak).toBe(false);
    jest.useRealTimers();
  });

  it('reconnects after a drop, once it was in', async () => {
    const { emit } = makeDaily();
    const call = await openDailyCall(JOIN, makeMedia().media);
    const interrupted = { type: 'signaling', event: 'interrupted' };

    emit('network-connection', interrupted);
    expect(call.getState().status).toBe('connecting');
    emit('joined-meeting');
    emit('network-connection', { type: 'sfu', event: 'interrupted' });
    expect(call.getState().status).toBe('joined');
    emit('network-connection', interrupted);
    expect(call.getState().status).toBe('reconnecting');
    emit('network-connection', { type: 'signaling', event: 'connected' });
    expect(call.getState().status).toBe('joined');
  });

  it.each([
    ['ejected', 'over'],
    ['exp-room', 'over'],
    ['connection-error', 'failed'],
  ])('ends on a %s error as "%s"', async (type, status) => {
    const { emit } = makeDaily();
    const call = await openDailyCall(JOIN, makeMedia().media);
    emit('joined-meeting');
    emit('error', { error: { type } });
    emit('left-meeting');
    expect(call.getState().status).toBe(status);
  });

  it('is over when the meeting is left, and failed when it never joined', async () => {
    const first = makeDaily();
    const call = await openDailyCall(JOIN, makeMedia().media);
    first.emit('joined-meeting');
    first.emit('left-meeting');
    expect(call.getState().status).toBe('over');

    const second = makeDaily();
    second.daily.join.mockRejectedValue(new Error('no network'));
    const refused = await openDailyCall(JOIN, makeMedia().media);
    await Promise.resolve();
    await Promise.resolve();
    expect(refused.getState().status).toBe('failed');
  });

  it('passes the controls on, and closes for good before another call starts', async () => {
    const { daily, emit } = makeDaily();
    const call = await openDailyCall(JOIN, makeMedia().media);
    emit('joined-meeting');

    call.setMic(false);
    call.setCamera(true);
    expect(daily.setLocalAudio).toHaveBeenCalledWith(false);
    expect(daily.setLocalVideo).toHaveBeenCalledWith(true);
    call.dropVideo();
    expect(daily.setLocalVideo).toHaveBeenLastCalledWith(false);
    expect(daily.updateReceiveSettings).toHaveBeenCalledWith({ '*': { video: { layer: 0 } } });

    void call.close();
    emit('left-meeting');
    expect(call.getState().status).toBe('joined');
    await openDailyCall(JOIN, makeMedia().media);
    expect(daily.destroy).toHaveBeenCalledTimes(1);
  });
});

describe('openTestCall', () => {
  it('is joined at once with the preview, which its controls turn on and off', () => {
    const { media, tracks } = makeMedia();
    const call = openTestCall(media);
    expect(call.getState()).toMatchObject({ status: 'joined', isTest: true, isMicOn: true });

    call.setMic(false);
    call.setCamera(false);
    expect(tracks.map(({ enabled }) => enabled)).toEqual([false, false]);
    expect(call.getState()).toMatchObject({ isMicOn: false, isCameraOn: false });
    expect(call.getState().localVideo).toBeUndefined();
    call.setCamera(true);
    expect(call.getState().localVideo).toBe(tracks[0]);
  });

  it('copes without any devices', () => {
    const call = openTestCall({ stream: null, isMicOn: true, isCameraOn: true });
    call.setMic(true);
    call.setCamera(true);
    call.dropVideo();
    expect(call.getState()).toMatchObject({ isMicOn: false, isCameraOn: false });
    return expect(call.close()).resolves.toBeUndefined();
  });
});
