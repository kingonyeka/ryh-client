import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeMemberBooking } from '@/features/consultations/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { CONNECTING, createStore, openCall, type CallState } from '../call';
import type { VisitQuestion, VisitRoom } from '../schemas';
import { makeVisitQuestion, makeVisitRoom } from '../test-data';
import { CallEndedScreen } from './CallEndedScreen';
import { VisitScreen } from './VisitScreen';

const ID = 'bk-1';
const BOOKING = `/bookings/${ID}`;
const VISIT = `${BOOKING}/visit`;

const mockReplace = jest.fn();
let mockQuery = '';

jest.mock('next/navigation', () => {
  const router = { push: jest.fn(), replace: (href: string) => mockReplace(href) };
  return {
    usePathname: () => '/consultations/bk-1/visit',
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams(mockQuery),
  };
});
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('../call', () => ({ ...jest.requireActual('../call'), openCall: jest.fn() }));

const mockApi = jest.mocked(api);
const mockOpenCall = jest.mocked(openCall);

// ── devices ──────────────────────────────────────────────────────────────────────────────────
const mockGetUserMedia = jest.fn();

function makeTrack(kind: 'video' | 'audio', deviceId: string) {
  return { kind, enabled: true, stop: jest.fn(), getSettings: () => ({ deviceId }) };
}

function makeStream(kinds: ('video' | 'audio')[] = ['video', 'audio']) {
  const tracks = kinds.map((kind) => makeTrack(kind, `${kind}-1`));
  const ofKind = (kind: string) => tracks.filter((track) => track.kind === kind);
  return {
    getTracks: () => tracks,
    getVideoTracks: () => ofKind('video'),
    getAudioTracks: () => ofKind('audio'),
  };
}

beforeAll(() => {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: mockGetUserMedia,
      enumerateDevices: () =>
        Promise.resolve([
          { kind: 'videoinput', deviceId: 'video-1', label: 'FaceTime HD Camera' },
          { kind: 'videoinput', deviceId: 'video-2', label: '' },
          { kind: 'audioinput', deviceId: 'audio-1', label: 'MacBook Microphone' },
          { kind: 'audiooutput', deviceId: 'out-1', label: 'MacBook Speakers' },
          { kind: 'audiooutput', deviceId: 'out-2', label: 'Headphones' },
        ]),
    },
  });
  Object.defineProperty(globalThis, 'MediaStream', { configurable: true, value: jest.fn() });
});

// ── the API and the call ─────────────────────────────────────────────────────────────────────
let room: VisitRoom;
let questions: VisitQuestion[];
let refusals: Record<string, ApiError>;

const postsTo = (path: string) =>
  mockApi.mock.calls
    .filter(([called, options]) => called === path && options?.method === 'POST')
    .map(([, options]) => options?.body);

function makeCall(state: Partial<CallState> = {}) {
  const store = createStore({ ...CONNECTING, status: 'joined', joinedAt: Date.now(), ...state });
  const call = {
    getState: store.getState,
    subscribe: store.subscribe,
    setMic: jest.fn((isMicOn: boolean) => store.update({ isMicOn })),
    setCamera: jest.fn((isCameraOn: boolean) => store.update({ isCameraOn })),
    dropVideo: jest.fn(),
    close: jest.fn(() => Promise.resolve()),
  };
  mockOpenCall.mockResolvedValue(call);
  return { call, update: (patch: Partial<CallState>) => act(() => store.update(patch)) };
}

const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
/** Waits until it can be used: "Looks good" is off until the camera is ready. */
async function click(name: string | RegExp) {
  const button = await screen.findByRole('button', { name });
  await waitFor(() => expect(button).toBeEnabled());
  await user.click(button);
}
/** The next poll (every 3 seconds). */
const poll = () => act(() => jest.advanceTimersByTimeAsync(3100));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-11-26T15:20:00Z'), advanceTimers: true });
  jest.clearAllMocks();
  mockQuery = '';
  room = makeVisitRoom();
  questions = [];
  refusals = {};
  jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  mockGetUserMedia.mockImplementation(() => Promise.resolve(makeStream()));
  makeCall();
  mockApi.mockImplementation(async (path, options) => {
    if (refusals[path]) throw refusals[path];
    const body = options?.body as Record<string, string> | undefined;
    if (path === BOOKING) return makeMemberBooking();
    if (path === VISIT) return room;
    if (path === `${VISIT}/check-in`) {
      room = { ...room, state: 'waiting', checkedInAt: new Date().toISOString() };
      return room;
    }
    if (path === `${VISIT}/join`) {
      return { provider: 'daily', roomUrl: 'https://ryh.daily.co/room', token: 'tok' };
    }
    if (path === '/notes')
      return options?.method === 'POST' ? {} : { consultations: [], personal: [] };
    if (path === `${VISIT}/questions`) {
      if (options?.method !== 'POST') return { questions };
      const asked = makeVisitQuestion({ id: `vq-${questions.length + 1}`, prompt: body?.prompt });
      questions = [...questions, asked];
      return asked;
    }
    const answered = questions.find(({ id }) => path === `${VISIT}/questions/${id}/answer`);
    if (answered) return { ...answered, answer: body?.answer ?? null, answeredAt: 'now' };
    throw new ApiError(404, { code: 'booking_not_found' });
  });
});
afterEach(() => jest.useRealTimers());

const open = () => renderWithClient(<VisitScreen bookingId={ID} />);
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });

async function reachWaitingRoom(answer: string | RegExp = 'Agree and continue') {
  open();
  await click(answer);
  await click('Looks good');
  await heading('Dr. Dieter will let you in shortly');
}

async function reachCall(answer?: string | RegExp) {
  await reachWaitingRoom(answer);
  room = { ...room, state: 'admitted', admitted: true };
  await poll();
}

describe('before the call', () => {
  it('asks for consent, checks the devices, then waits for Dr. Dieter', async () => {
    room = makeVisitRoom({ sharedNotes: ['Energy dips after lunch'] });
    open();
    expect(screen.getByRole('status', { name: 'Loading your call' })).toBeInTheDocument();
    expect(await heading('This call will be recorded')).toBeVisible();
    expect(screen.getByText('Energy dips after lunch')).toBeVisible();
    expect(screen.getByText(/Only your care team can watch it/)).toBeVisible();
    expect(mockGetUserMedia).not.toHaveBeenCalled();

    await click('Agree and continue');
    expect(await screen.findByText('Your camera and mic are on')).toBeVisible();
    expect(mockGetUserMedia).toHaveBeenCalledWith({ video: true, audio: true });

    await click('Looks good');
    expect(await heading('Dr. Dieter will let you in shortly')).toBeVisible();
    expect(postsTo(`${VISIT}/check-in`)).toEqual([{ transcriptConsent: true }]);
    expect(screen.getByText(/can't see or hear you until you're let in/)).toBeVisible();
  });

  it('asks only about the notetaker when the call is not recorded', async () => {
    room = makeVisitRoom({ recording: false });
    open();
    expect(await heading('An AI notetaker can join the call')).toBeVisible();
    expect(screen.queryByText('Video and audio recording')).not.toBeInTheDocument();

    await click('Continue without agreeing');
    await click('Looks good');
    await waitFor(() =>
      expect(postsTo(`${VISIT}/check-in`)).toEqual([{ transcriptConsent: false }]),
    );
  });

  it('changes the camera, mutes, and remembers both in the waiting room', async () => {
    open();
    await click('Agree and continue');
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Camera' }), 'Camera 2');
    expect(mockGetUserMedia).toHaveBeenLastCalledWith({
      video: { deviceId: { exact: 'video-2' } },
      audio: { deviceId: { exact: 'audio-1' } },
    });
    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Speaker' }),
      'Headphones',
    );
    await user.selectOptions(screen.getByRole('combobox', { name: 'Microphone' }), 'audio-1');

    await click('Mute your mic');
    await click('Turn your camera off');
    expect(screen.getAllByText('Camera off')[0]).toBeVisible();
    await click('Looks good');
    expect(await screen.findByRole('button', { name: 'Turn your mic on' })).toBeVisible();

    await click('Camera and mic settings');
    expect(await heading('Check your camera and mic')).toBeVisible();
    await click('Looks good');
    expect(await heading('Dr. Dieter will let you in shortly')).toBeVisible();
    expect(postsTo(`${VISIT}/check-in`)).toHaveLength(1);
  });

  it('helps when the browser blocks the camera, and still lets them in', async () => {
    mockGetUserMedia.mockRejectedValue(new DOMException('no', 'NotAllowedError'));
    open();
    await click('Agree and continue');
    expect(await screen.findByText('Your browser is blocking your camera and mic')).toBeVisible();
    expect(screen.getByRole('button', { name: /Something not working/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await click('Try again');
    expect(mockGetUserMedia).toHaveBeenCalledTimes(2);
    await click('Continue anyway');
    expect(await heading('Dr. Dieter will let you in shortly')).toBeVisible();
  });

  it('goes on with the mic alone when there is no camera', async () => {
    mockGetUserMedia.mockImplementation(({ video }: MediaStreamConstraints) =>
      video
        ? Promise.reject(new DOMException('no', 'NotFoundError'))
        : Promise.resolve(makeStream(['audio'])),
    );
    open();
    await click('Agree and continue');
    expect(await screen.findByText('No camera found')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Looks good' })).toBeEnabled();
  });

  it('says when a test sound cannot play, and goes back to the consent', async () => {
    open();
    await click('Agree and continue');
    await click('Play a test sound');
    expect(await screen.findByText(/couldn't play it/)).toBeVisible();
    await click('Back');
    expect(await heading('This call will be recorded')).toBeVisible();
  });

  it('says why they could not be checked in', async () => {
    refusals[`${VISIT}/check-in`] = new ApiError(409, { code: 'visit_over' });
    open();
    await click('Agree and continue');
    await click('Looks good');
    expect(await screen.findByText(/This visit has ended/)).toBeVisible();
  });

  it('sends a question, and shows when Dr. Dieter runs late', async () => {
    await reachWaitingRoom();
    await user.type(screen.getByRole('textbox', { name: 'Your question' }), 'Is coffee fine?');
    await click('Send question');
    expect(await screen.findByText('Is coffee fine?')).toBeVisible();
    expect(screen.getByText('Sent to Dr. Dieter')).toBeVisible();
    expect(postsTo(`${VISIT}/questions`)).toEqual([
      { clientId: expect.any(String), prompt: 'Is coffee fine?' },
    ]);

    await click(/While you wait/);
    expect(screen.getByText(/Find a quiet, bright spot/)).toBeVisible();
    room = { ...room, clinician: { ...room.clinician, runningLateMinutes: 5 } };
    await poll();
    expect(screen.getByText('Dr. Dieter is running about 5 minutes late')).toBeVisible();
    expect(await heading(/^New start: about/)).toBeVisible();
  });

  it('keeps a question that could not be sent, and sends the same one again', async () => {
    await reachWaitingRoom();
    refusals[`${VISIT}/questions`] = new ApiError(500, { code: 'internal' });
    await user.type(screen.getByRole('textbox', { name: 'Your question' }), 'Is coffee fine?');
    await click('Send question');
    expect(await screen.findByText(/couldn't send it/)).toBeVisible();
    refusals = {};
    await click('Send question');
    await screen.findByText('Sent to Dr. Dieter');
    const [first, second] = postsTo(`${VISIT}/questions`);
    expect(second).toEqual(first);
  });

  it('waits for the waiting room to open', async () => {
    room = makeVisitRoom({ canCheckIn: false, checkInFrom: '2026-11-26T15:30:00Z' });
    open();
    expect(await heading("You're a little early")).toBeVisible();
    room = makeVisitRoom();
    await poll();
    expect(await heading('This call will be recorded')).toBeVisible();
  });

  it.each([
    ['completed', '/consultations/bk-1/ended'],
    ['no_show', '/consultations/bk-1'],
  ])('moves on from a visit that is %s', async (state, href) => {
    room = makeVisitRoom({ state, canCheckIn: false });
    open();
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(href));
  });

  it('sends a cancelled booking to its page, and says when one is missing', async () => {
    refusals[VISIT] = new ApiError(409, { code: 'visit_not_booked' });
    const { unmount } = open();
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1'));
    unmount();

    refusals = { [BOOKING]: new ApiError(404, { code: 'booking_not_found' }) };
    open();
    expect(await screen.findByText("We couldn't find this consultation")).toBeVisible();
  });

  it('can be loaded again after a failure', async () => {
    refusals[VISIT] = new ApiError(500, { code: 'internal' });
    open();
    const retry = await screen.findByRole('button', { name: 'Try again' });
    refusals = {};
    await user.click(retry);
    expect(await heading('This call will be recorded')).toBeVisible();
  });
});

describe('the call', () => {
  it('joins when Dr. Dieter lets them in, with the camera and mic as they left them', async () => {
    const { update } = makeCall({ status: 'connecting' });
    await reachCall();

    expect(await heading('Dr. Dieter let you in')).toBeVisible();
    expect(document.title).toBe('Dr. Dieter let you in');
    expect(mockOpenCall).toHaveBeenCalledWith(
      { provider: 'daily', roomUrl: 'https://ryh.daily.co/room', token: 'tok' },
      expect.objectContaining({ isMicOn: true, isCameraOn: true, cameraId: 'video-1' }),
    );

    expect(postsTo(`${VISIT}/join`)).toHaveLength(1);

    await update({ status: 'joined', joinedAt: Date.now(), isMicOn: true, isCameraOn: true });
    expect(await heading('Your call with Dr. Dieter')).toBeInTheDocument();
    expect(screen.getByText('Waiting for Dr. Dieter to come in…')).toBeVisible();
    await update({
      doctor: { isMuted: false, isSpeaking: true, video: {} as never, audio: {} as never },
      localVideo: {} as never,
      recording: 'on',
      isTranscribing: true,
      caption: 'How did you sleep?',
    });
    expect(screen.getByLabelText('Dr. Dieter')).toBeInTheDocument();
    expect(screen.getByText('Recording · AI notes on')).toBeInTheDocument();
    expect(screen.getByText('How did you sleep?')).toBeVisible();
    await click('Captions');
    expect(screen.queryByText('How did you sleep?')).not.toBeInTheDocument();
  });

  it('mutes, turns the camera off, and asks before leaving', async () => {
    const { call } = makeCall({ isMicOn: true, isCameraOn: true, isTest: true });
    await reachCall();
    expect(await screen.findByText(/This is a test call/)).toBeVisible();

    await click('Mute');
    await click('Turn camera off');
    expect(call.setMic).toHaveBeenCalledWith(false);
    expect(call.setCamera).toHaveBeenCalledWith(false);

    await click('Leave');
    await click('Stay');
    expect(mockReplace).not.toHaveBeenCalled();
    await click('Leave');
    await click('Leave call');
    expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1/ended?min=1');
  });

  it('answers his questions and asks theirs', async () => {
    await reachCall();
    questions = [
      makeVisitQuestion({ id: 'd-1', askedBy: 'clinician', kind: 'scale', prompt: 'Your energy?' }),
      makeVisitQuestion({ id: 'd-2', askedBy: 'clinician', prompt: 'Any allergies?' }),
      makeVisitQuestion({ id: 'p-1', answeredAt: '2026-11-26T15:40:00Z' }),
    ];
    await poll();
    expect(await screen.findByText('Dr. Dieter asked you a question')).toBeVisible();
    await click('Answer');

    const panel = within(screen.getByRole('complementary', { name: 'Questions' }));
    expect(panel.getByText('Answered')).toBeVisible();
    await user.click(panel.getByRole('button', { name: '3' }));
    await user.type(panel.getByRole('textbox', { name: 'Your answer' }), 'None');
    await user.click(panel.getByRole('button', { name: 'Send answer' }));
    expect(postsTo(`${VISIT}/questions/d-1/answer`)).toEqual([{ answer: '3' }]);
    expect(postsTo(`${VISIT}/questions/d-2/answer`)).toEqual([{ answer: 'None' }]);

    await user.click(panel.getByRole('button', { name: 'How fast is safe for me?' }));
    await user.click(panel.getByRole('button', { name: 'Send question' }));
    await waitFor(() =>
      expect(postsTo(`${VISIT}/questions`)).toEqual([
        { clientId: expect.any(String), prompt: 'How fast is safe for me?' },
      ]),
    );
    await click('Close questions');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('takes notes, keeping what is written while a question is answered', async () => {
    await reachCall();
    await click('Notes');
    expect(screen.getByRole('button', { name: 'Notes' })).toHaveAttribute('aria-expanded', 'true');
    const notes = () => within(screen.getByRole('complementary', { name: 'Notes' }));
    expect(await notes().findByText(/No notes yet/)).toBeVisible();
    await user.type(notes().getByRole('textbox', { name: 'Add a note' }), 'Walk after');

    questions = [makeVisitQuestion({ id: 'd-1', askedBy: 'clinician', prompt: 'Any allergies?' })];
    await poll();
    await user.click(await notes().findByRole('button', { name: 'Answer' }));
    expect(screen.queryByRole('complementary', { name: 'Notes' })).not.toBeInTheDocument();
    const answer = () => screen.getByRole('textbox', { name: 'Your answer' });
    await user.type(answer(), 'None');

    await click('Notes');
    await user.type(notes().getByRole('textbox', { name: 'Add a note' }), ' meals');
    await user.click(notes().getByRole('button', { name: 'Save note' }));
    await waitFor(() =>
      expect(postsTo('/notes')).toEqual([{ body: 'Walk after meals', bookingId: ID }]),
    );
    await waitFor(() =>
      expect(notes().getByRole('textbox', { name: 'Add a note' })).toHaveValue(''),
    );
    await click('Close notes');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    await click(/^Questions, 1/);
    expect(answer()).toHaveValue('None');
  });

  it('reconnects, or goes on with audio only', async () => {
    const { call, update } = makeCall();
    await reachCall();
    await heading('Your call with Dr. Dieter');
    await update({ isConnectionWeak: true });
    expect(screen.getByText(/Your connection is weak/)).toBeVisible();
    await update({ status: 'reconnecting' });
    await click('Switch to audio only');
    expect(call.dropVideo).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Switch to audio only' })).not.toBeInTheDocument();
  });

  it('ends when Dr. Dieter ends the visit, or the room closes', async () => {
    const { update } = makeCall({ joinedAt: Date.now() - 29 * 60_000 });
    await reachCall();
    await heading('Your call with Dr. Dieter');
    room = { ...room, state: 'completed', admitted: false };
    await poll();
    expect(mockReplace).toHaveBeenLastCalledWith('/consultations/bk-1/ended?min=29');

    mockReplace.mockClear();
    await update({ status: 'over', joinedAt: Date.now() - 1 });
    expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1/ended?min=1');
  });

  it('tries again when the room could not be opened', async () => {
    refusals[`${VISIT}/join`] = new ApiError(502, { code: 'video_provider_unavailable' });
    await reachCall();
    expect(await heading("We couldn't open the call")).toBeVisible();
    refusals = {};
    await click('Try again');
    expect(await heading('Your call with Dr. Dieter')).toBeInTheDocument();
  });

  it('goes straight back in after a refresh', async () => {
    room = makeVisitRoom({ state: 'in_progress', admitted: true, canCheckIn: false });
    open();
    await click('Agree and go back in');
    expect(await heading('Your call with Dr. Dieter')).toBeInTheDocument();
    expect(mockOpenCall).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ stream: null, isMicOn: true, isCameraOn: true }),
    );
  });

  it('leaves the room when the page is left', async () => {
    const { call } = makeCall();
    room = makeVisitRoom({ state: 'in_progress', admitted: true });
    const { unmount } = open();
    await click('Agree and go back in');
    await heading('Your call with Dr. Dieter');
    unmount();
    expect(call.close).toHaveBeenCalled();
  });
});

describe('someone who did not agree to being recorded', () => {
  const NO = 'Continue without agreeing';
  const HELD = 'Your camera and mic are off';

  it('joins with the camera and mic off while recording is switched on', async () => {
    const { call } = makeCall();
    await reachCall(NO);

    expect(await screen.findByRole('heading', { name: HELD })).toBeVisible();
    expect(mockOpenCall).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ isMicOn: false, isCameraOn: false }),
    );
    expect(call.setMic).toHaveBeenLastCalledWith(false);
    expect(call.setCamera).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: 'Unmute' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Turn camera on' })).toBeDisabled();

    await click('Ask Dr. Dieter to turn it off');
    expect(await screen.findByText(/We've asked Dr. Dieter/)).toBeVisible();
    expect(postsTo(`${VISIT}/questions`)).toEqual([
      { clientId: expect.any(String), prompt: expect.stringMatching(/^Please turn recording off/) },
    ]);

    // He switches it off: they can turn the camera and mic on themselves.
    room = { ...room, recording: false };
    await poll();
    expect(screen.queryByRole('heading', { name: HELD })).not.toBeInTheDocument();
    await click('Unmute');
    expect(call.setMic).toHaveBeenLastCalledWith(true);
  });

  it('is cut off the moment a recording starts, until it stops', async () => {
    room = makeVisitRoom({ recording: false });
    const { call, update } = makeCall({ isMicOn: true, isCameraOn: true });
    // They agreed to the notetaker; nobody asked them about a recording.
    await reachCall('Agree and continue');
    await heading('Your call with Dr. Dieter');
    expect(call.setMic).not.toHaveBeenCalled();

    await update({ recording: 'on' });
    expect(screen.getByRole('heading', { name: HELD })).toBeVisible();
    expect(call.getState()).toMatchObject({ isMicOn: false, isCameraOn: false });

    await update({ recording: 'off' });
    expect(screen.queryByRole('heading', { name: HELD })).not.toBeInTheDocument();
  });

  it('can agree after all', async () => {
    const { call } = makeCall();
    await reachCall(NO);
    await click('I agree to be recorded');
    expect(screen.queryByRole('heading', { name: HELD })).not.toBeInTheDocument();
    expect(call.getState()).toMatchObject({ isMicOn: true, isCameraOn: true });
  });
});

describe('CallEndedScreen (P2·31)', () => {
  const openEnded = () => renderWithClient(<CallEndedScreen bookingId={ID} />);

  it('says how long it was, what happens next, and asks for a one-tap rating', async () => {
    mockQuery = 'min=29';
    room = makeVisitRoom({ state: 'completed' });
    openEnded();
    expect(await heading('Call ended · 29 min')).toBeVisible();
    expect(screen.getByText(/^Thanks, Jane/)).toBeVisible();
    const next = screen.getByRole('region', { name: 'What happens next' });
    expect(within(next).getAllByRole('listitem')).toHaveLength(3);
    const rate = screen.getByRole('region', { name: 'How was your call?' });
    expect(within(rate).getAllByRole('link')).toHaveLength(5);
    expect(within(rate).getByRole('link', { name: 'Rate it 4 stars' })).toHaveAttribute(
      'href',
      `/consultations/${ID}/review?stars=4`,
    );
  });

  it('offers the way back in while the visit is still on', async () => {
    mockQuery = 'min=soon';
    room = makeVisitRoom({ state: 'in_progress', admitted: true });
    openEnded();
    expect(await heading('You left the call')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Rejoin the call' })).toHaveAttribute(
      'href',
      '/consultations/bk-1/visit',
    );
  });

  it('is not for a visit that has not happened, or cannot be loaded', async () => {
    const { unmount } = openEnded();
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1'));
    unmount();

    refusals[VISIT] = new ApiError(500, { code: 'internal' });
    openEnded();
    const retry = await screen.findByRole('button', { name: 'Try again' });
    refusals = {};
    room = makeVisitRoom({ state: 'completed' });
    await user.click(retry);
    expect(await heading('Call ended')).toBeVisible();
  });
});
