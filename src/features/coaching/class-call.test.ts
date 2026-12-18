import Daily from '@daily-co/daily-js';

import { handOrder, openClass, openTestClass, REACTION_MS, type ClassMedia } from './class-call';
import { openDailyClass } from './class-call-daily';

jest.mock('@daily-co/daily-js', () => ({
  __esModule: true,
  default: { createCallObject: jest.fn() },
}));

const JOIN = { roomUrl: 'https://ryh.daily.co/ryh-class-1', token: 'tok', expiresAt: '' };
const TEST_JOIN = { ...JOIN, roomUrl: 'http://localhost:8000/v1/coaching/dev-room/ryh-class-1' };

const track = (kind: string) => ({ kind, enabled: true, stop: jest.fn() });
const playing = (name: string) => ({ state: 'playable', persistentTrack: name });
const off = { state: 'off' };

function makeMedia(overrides: Partial<ClassMedia> = {}) {
  const tracks = [track('video'), track('audio')];
  const stream = {
    getTracks: () => tracks,
    getVideoTracks: () => [tracks[0]],
    getAudioTracks: () => [tracks[1]],
  } as unknown as MediaStream;
  return {
    tracks,
    media: { stream, isMicOn: true, isCameraOn: true, name: 'Jane T.', ...overrides },
  };
}

/** A Daily call object: handlers by event, and participants a test can change. */
function makeDaily() {
  const handlers: Record<string, (event: unknown) => void> = {};
  let people: Record<string, unknown> = {
    local: {
      local: true,
      session_id: 'me',
      user_name: 'Jane T.',
      tracks: { audio: playing('my-audio'), video: playing('my-video'), screenVideo: off },
    },
  };
  const daily = {
    on: jest.fn(),
    join: jest.fn(() => Promise.resolve()),
    leave: jest.fn(() => Promise.resolve()),
    destroy: jest.fn(() => Promise.resolve()),
    participants: jest.fn(() => people),
    localAudio: jest.fn(() => true),
    localVideo: jest.fn(() => true),
    setLocalAudio: jest.fn(),
    setLocalVideo: jest.fn(),
    sendAppMessage: jest.fn(),
  };
  daily.on.mockImplementation((event: string, handler: (event: unknown) => void) => {
    handlers[event] = handler;
    return daily;
  });
  jest.mocked(Daily.createCallObject).mockReturnValue(daily as never);
  return {
    daily,
    emit: (event: string, data: unknown = {}) => handlers[event]?.(data),
    setPeople: (next: Record<string, unknown>) => {
      people = { local: people.local, ...next };
    },
  };
}

const coach = {
  local: false,
  owner: true,
  session_id: 'host',
  user_name: 'Dr. Dieter',
  tracks: {
    audio: playing('dr-audio'),
    video: playing('dr-video'),
    screenVideo: playing('slides'),
  },
};
const amara = {
  local: false,
  session_id: 'amara',
  user_name: 'Amara O.',
  tracks: { audio: off, video: off, screenVideo: off },
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

describe('openDailyClass', () => {
  it('joins with their token, name and devices', async () => {
    const { daily } = makeDaily();
    const { media } = makeMedia({ cameraId: 'cam-2', isCameraOn: false });

    const call = await openDailyClass(JOIN, media);

    expect(Daily.createCallObject).toHaveBeenCalledWith({ dailyConfig: { avoidEval: true } });
    expect(daily.join).toHaveBeenCalledWith({
      url: JOIN.roomUrl,
      token: 'tok',
      userName: 'Jane T.',
      videoSource: 'cam-2',
      audioSource: true,
      startVideoOff: true,
      startAudioOff: false,
    });
    expect(call.getState().status).toBe('connecting');
  });

  it('shows everyone, with the coach as host, and passes chat, hands and reactions', async () => {
    jest.useFakeTimers();
    const { daily, emit, setPeople } = makeDaily();
    const { media, tracks } = makeMedia();
    const call = await openDailyClass(JOIN, media);

    emit('joined-meeting');
    expect(tracks.every((item) => item.stop.mock.calls.length === 1)).toBe(true);
    setPeople({ host: coach, amara });
    emit('participant-joined', { participant: amara });

    const { people } = call.getState();
    expect(people.map(({ name, isHost, isYou }) => [name, isHost, isYou])).toEqual([
      ['Jane T.', false, true],
      ['Dr. Dieter', true, false],
      ['Amara O.', false, false],
    ]);
    expect(people[1]).toMatchObject({ video: 'dr-video', screen: 'slides', audio: 'dr-audio' });
    expect(people[2]).toMatchObject({ isMuted: true, video: undefined });

    call.sendChat('Same here!');
    expect(daily.sendAppMessage).toHaveBeenCalledWith({ kind: 'chat', text: 'Same here!' }, '*');
    emit('app-message', { fromId: 'host', data: { kind: 'chat', text: 'Great question.' } });
    expect(
      call.getState().messages.map(({ name, isHost, isYou, text }) => [name, isHost, isYou, text]),
    ).toEqual([
      ['Jane T.', false, true, 'Same here!'],
      ['Dr. Dieter', true, false, 'Great question.'],
    ]);

    emit('app-message', { fromId: 'amara', data: { kind: 'hand', isUp: true } });
    jest.advanceTimersByTime(1000);
    call.setHand(true);
    expect(handOrder(call.getState().people).map(({ name }) => name)).toEqual([
      'Amara O.',
      'Jane T.',
    ]);
    // A newcomer hears that Jane's hand is up.
    emit('participant-joined', { participant: { session_id: 'new' } });
    expect(daily.sendAppMessage).toHaveBeenLastCalledWith({ kind: 'hand', isUp: true }, 'new');
    emit('participant-left', { participant: amara });
    setPeople({ host: coach });
    emit('participant-updated');
    expect(handOrder(call.getState().people).map(({ name }) => name)).toEqual(['Jane T.']);

    emit('app-message', { fromId: 'host', data: { kind: 'react', emoji: '👏' } });
    expect(call.getState().people[1]?.reaction).toBe('👏');
    jest.advanceTimersByTime(REACTION_MS);
    expect(call.getState().people[1]?.reaction).toBeUndefined();
    // Anything else on the channel is ignored.
    emit('app-message', { fromId: 'host', data: { kind: 'poll' } });
    expect(call.getState().messages).toHaveLength(2);
  });

  it('follows recording, captions, the connection and the end of the class', async () => {
    jest.useFakeTimers();
    const { daily, emit } = makeDaily();
    const call = await openDailyClass(JOIN, makeMedia().media);
    emit('joined-meeting');

    emit('recording-started');
    expect(call.getState().recording).toBe('on');
    emit('recording-stopped');
    expect(call.getState().recording).toBe('off');
    emit('transcription-message', { text: 'Welcome, everyone.' });
    expect(call.getState().caption).toBe('Welcome, everyone.');
    jest.advanceTimersByTime(6000);
    expect(call.getState().caption).toBeUndefined();
    emit('network-quality-change', { networkState: 'bad' });
    expect(call.getState().isConnectionWeak).toBe(true);
    emit('network-connection', { type: 'signaling', event: 'interrupted' });
    expect(call.getState().status).toBe('reconnecting');
    emit('network-connection', { type: 'signaling', event: 'connected' });
    expect(call.getState().status).toBe('joined');
    emit('active-speaker-change', { activeSpeaker: { peerId: 'host' } });
    expect(call.getState().speakerId).toBe('host');

    call.setMic(false);
    call.setCamera(false);
    expect(daily.setLocalAudio).toHaveBeenCalledWith(false);
    expect(daily.setLocalVideo).toHaveBeenCalledWith(false);
    call.react('❤️');
    expect(daily.sendAppMessage).toHaveBeenCalledWith({ kind: 'react', emoji: '❤️' }, '*');

    emit('error', { error: { type: 'ejected' } });
    expect(call.getState().status).toBe('over');
    await call.close();
    expect(daily.leave).toHaveBeenCalled();
    expect(daily.destroy).toHaveBeenCalled();
  });

  it('says when it could not connect, and when the class ends', async () => {
    const { daily, emit } = makeDaily();
    daily.join.mockRejectedValueOnce(new Error('no'));
    const failed = await openDailyClass(JOIN, makeMedia().media);
    await Promise.resolve();
    expect(failed.getState().status).toBe('failed');
    await failed.close();

    const again = makeDaily();
    const call = await openDailyClass(JOIN, makeMedia().media);
    again.emit('joined-meeting');
    again.emit('left-meeting');
    expect(call.getState().status).toBe('over');
    emit('error', {});
  });
});

describe('openTestClass', () => {
  it('is you alone, with your camera, hand, reactions and chat', () => {
    jest.useFakeTimers();
    const { media, tracks } = makeMedia({ isMicOn: false });
    const call = openTestClass(media);

    expect(call.getState()).toMatchObject({ status: 'joined', isTest: true, isMicOn: false });
    expect(call.getState().people).toEqual([
      expect.objectContaining({ name: 'Jane T.', isYou: true, isMuted: true, video: tracks[0] }),
    ]);
    call.setMic(true);
    expect(call.getState().isMicOn).toBe(true);
    call.setCamera(false);
    expect(call.getState().people[0]?.video).toBeUndefined();
    call.setHand(true);
    expect(call.getState().people[0]?.handSince).toEqual(expect.any(Number));
    call.react('👍');
    expect(call.getState().people[0]?.reaction).toBe('👍');
    jest.advanceTimersByTime(REACTION_MS);
    expect(call.getState().people[0]?.reaction).toBeUndefined();
    call.sendChat('Testing');
    expect(call.getState().messages[0]).toMatchObject({ text: 'Testing', isYou: true });
    return call.close();
  });

  it('copes without a camera or mic', () => {
    const call = openTestClass({ stream: null, isMicOn: true, isCameraOn: true, name: 'Jane' });
    call.setMic(true);
    call.setCamera(true);
    expect(call.getState()).toMatchObject({ isMicOn: false, isCameraOn: false });
  });
});

describe('openClass', () => {
  it('opens the test room for the backend’s pretend rooms, and Daily for real ones', async () => {
    const test = await openClass(TEST_JOIN, makeMedia().media);
    expect(test.getState().isTest).toBe(true);
    expect(Daily.createCallObject).not.toHaveBeenCalled();

    makeDaily();
    const real = await openClass(JOIN, makeMedia().media);
    expect(real.getState().isTest).toBe(false);
    expect(Daily.createCallObject).toHaveBeenCalled();

    const broken = await openClass({ ...JOIN, roomUrl: 'not a url' }, makeMedia().media);
    expect(broken.getState().isTest).toBe(true);
  });
});
