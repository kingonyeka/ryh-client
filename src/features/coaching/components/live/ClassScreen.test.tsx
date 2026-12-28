import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeClassLobby } from '../../test-data';
import { ClassScreen } from './ClassScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const ENROLMENT = makeEnrolment();
const NOW = new Date('2027-01-27T00:00:00.000Z');
const in6Minutes = new Date(NOW.getTime() + 6 * 60_000).toISOString();
/** The backend's pretend room: the app opens its test room, without Daily. */
const TEST_ROOM = {
  roomUrl: 'http://localhost:8000/v1/coaching/dev-room/ryh-class-ses-3',
  token: 'tok',
  expiresAt: '2027-01-27T02:30:00.000Z',
};

const mockGetUserMedia = jest.fn();

type Answers = Record<string, unknown>;

const MEMBER: Answers = {
  'GET /coaching/me': makeMe({ hold: null, currentEnrolmentId: ENROLMENT.id }),
  [`GET /coaching/enrolments/${ENROLMENT.id}`]: ENROLMENT,
};

function answerWith(answers: Answers) {
  mockApi.mockImplementation(async (path, options) => {
    const key = `${options?.method ?? 'GET'} ${path}`;
    if (!(key in answers)) throw new ApiError(404, { title: 'Not found', status: 404 });
    const answer = answers[key];
    if (answer instanceof ApiError) throw answer;
    return answer;
  });
}

async function renderClass(answers: Answers) {
  answerWith({ ...MEMBER, ...answers });
  renderWithClient(<ClassScreen sessionId="ses-3" />);
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

describe('ClassScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    mockApi.mockReset();
    mockPush.mockReset();
    mockReplace.mockReset();
    mockGetUserMedia.mockReset().mockRejectedValue(new DOMException('None', 'NotFoundError'));
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: mockGetUserMedia, enumerateDevices: async () => [] },
    });
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  afterEach(() => jest.useRealTimers());

  it('shows the lobby, joins, and takes part in the class (MT·05, MT·06)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(in6Minutes),
      'POST /coaching/sessions/ses-3/join': TEST_ROOM,
    });

    expect(screen.getByText('Week 3 live class')).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Week 3 · Meal timing & cravings' }),
    ).toBeVisible();
    expect(screen.getByText('Starts in 6 min')).toBeVisible();
    expect(screen.getByText('Host · Lead Physician')).toBeVisible();
    expect(screen.getByText('9 of 15 classmates already here')).toBeVisible();
    const name = screen.getByRole('textbox', { name: 'Name shown to the class' });
    expect(name).toHaveValue('Jane T.');
    await user.clear(name);
    await user.type(name, 'Jane');
    await user.click(screen.getByRole('checkbox', { name: 'Join with my camera off' }));
    await user.click(screen.getByRole('button', { name: 'Join class' }));

    expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-3/join', {
      method: 'POST',
      body: { name: 'Jane' },
    });
    expect(await screen.findByText(/Test room:/)).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Week 3 · Meal timing & cravings' }),
    ).toBeVisible();
    expect(screen.getByText('1 in class')).toBeVisible();

    const panel = screen.getByRole('region', { name: 'Class chat, people and notes' });
    await user.type(
      within(panel).getByRole('textbox', { name: 'Message everyone' }),
      'Hello all{Enter}',
    );
    expect(within(panel).getByRole('list', { name: 'Messages' })).toHaveTextContent('Hello all');

    await user.click(screen.getByRole('button', { name: 'Raise hand' }));
    expect(within(panel).getByText(/you're 1st to speak/)).toBeVisible();
    await user.click(within(panel).getByRole('button', { name: 'Lower' }));
    expect(within(panel).queryByText(/to speak/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'React' }));
    await user.click(screen.getByRole('button', { name: 'React 👏' }));
    expect(screen.getByRole('img', { name: 'Jane reacted 👏' })).toBeVisible();

    await user.click(within(panel).getByRole('tab', { name: 'People · 1' }));
    expect(within(panel).getByRole('list', { name: 'People in class' })).toHaveTextContent(
      'Jane (you)',
    );
    await user.click(screen.getByRole('button', { name: 'Chat' }));
    expect(
      screen.queryByRole('region', { name: 'Class chat, people and notes' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Captions' }));
    await user.click(screen.getByRole('button', { name: 'Unmute' }));

    await user.click(screen.getByRole('button', { name: 'Leave class' }));
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith('/learn/coaching/classes/ses-3/ended'),
    );
  });

  it('takes private notes during the class, apart from the chat', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(in6Minutes),
      'POST /coaching/sessions/ses-3/join': TEST_ROOM,
      'GET /coaching/notes': { classes: [] },
      'POST /coaching/sessions/ses-3/notes': {},
    });
    await user.click(screen.getByRole('button', { name: 'Join class' }));
    await screen.findByText(/Test room:/);

    const notesTool = screen.getByRole('button', { name: 'Notes' });
    const chatTool = screen.getByRole('button', { name: 'Chat' });
    await user.type(screen.getByRole('textbox', { name: 'Message everyone' }), 'Hi');
    await user.click(notesTool);
    expect(notesTool).toHaveAttribute('aria-pressed', 'true');
    expect(chatTool).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('tab', { name: 'Notes' })).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByText(/No notes yet/)).toBeVisible();
    // The message box is gone, so a note can't be sent to everyone.
    expect(screen.queryByRole('textbox', { name: 'Message everyone' })).not.toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Add a note' }), 'Eat');

    await user.click(chatTool);
    expect(screen.queryByRole('textbox', { name: 'Add a note' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message everyone' })).toHaveValue('Hi');
    await user.click(notesTool);
    await user.click(notesTool);
    expect(screen.queryByRole('region', { name: /Class chat/ })).not.toBeInTheDocument();
    await user.click(notesTool);

    await user.type(screen.getByRole('textbox', { name: 'Add a note' }), ' by 8');
    await user.click(screen.getByRole('button', { name: 'Save note' }));
    await waitFor(() =>
      expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-3/notes', {
        method: 'POST',
        body: { body: 'Eat by 8' },
      }),
    );
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Add a note' })).toHaveValue(''),
    );
  });

  it('has a way out before and during the class, asking first in the call (newest fixes)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(in6Minutes),
      'POST /coaching/sessions/ses-3/join': TEST_ROOM,
    });

    // The lobby: the logo goes home, Exit back to coaching (opened directly here).
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/home');
    expect(screen.getByRole('link', { name: 'Exit to Coaching' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );

    await user.click(screen.getByRole('button', { name: 'Join class' }));
    await screen.findByText(/Test room:/);
    await user.click(screen.getByRole('button', { name: 'Exit to Coaching' }));
    const dialog = screen.getByRole('dialog', { name: 'Leave the class?' });
    await user.click(within(dialog).getByRole('button', { name: 'Stay in class' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Home' }));
    await user.click(
      within(screen.getByRole('dialog', { name: 'Leave the class?' })).getByRole('button', {
        name: 'Leave class',
      }),
    );
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/home'));
  });

  it('waits until joining opens', async () => {
    const later = new Date(NOW.getTime() + 2 * 3_600_000).toISOString();
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(later, { state: 'today' }),
    });

    expect(screen.getByText(/Starts in 2h · join opens at/)).toBeVisible();
    expect(mockGetUserMedia).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Join opens at/ })).toBeDisabled();
  });

  it('explains why joining failed', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(in6Minutes),
      'POST /coaching/sessions/ses-3/join': new ApiError(409, {
        title: 'Over',
        status: 409,
        code: 'class_over',
      }),
    });

    await user.click(screen.getByRole('button', { name: 'Join class' }));
    expect(await screen.findByText(/This class has ended. Watch the replay/)).toBeVisible();
  });

  it('points to the replay once the class is over, and says when it was cancelled', async () => {
    const earlier = new Date(NOW.getTime() - 2 * 3_600_000).toISOString();
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(earlier, {
        state: 'ended',
        replay: { status: 'ready', ready: true, durationSeconds: 3480, thumbnailUrl: null },
      }),
    });
    expect(screen.getByText('This class has ended')).toBeVisible();
    expect(mockGetUserMedia).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Watch the replay' })).toHaveAttribute(
      'href',
      '/learn/coaching/replays/ses-3',
    );
    expect(screen.queryByRole('button', { name: /Join/ })).not.toBeInTheDocument();
  });

  it('says when the class was cancelled', async () => {
    await renderClass({
      'GET /coaching/sessions/ses-3': makeClassLobby(in6Minutes, {
        state: 'cancelled',
        cancelled: true,
      }),
    });
    expect(screen.getByText('This class was cancelled')).toBeVisible();
    expect(screen.getByRole('link', { name: 'View schedule' })).toHaveAttribute(
      'href',
      '/learn/coaching/schedule',
    );
  });

  it('offers to try again when the class fails to load', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderClass({
      'GET /coaching/sessions/ses-3': new ApiError(503, { title: 'Down', status: 503 }),
    });
    expect(screen.getByText("We couldn't load the class")).toBeVisible();

    answerWith({ ...MEMBER, 'GET /coaching/sessions/ses-3': makeClassLobby(in6Minutes) });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: 'Join class' })).toBeVisible();
  });

  it('sends someone outside the program to coaching', async () => {
    answerWith({ 'GET /coaching/me': makeMe({ hold: null }) });
    renderWithClient(<ClassScreen sessionId="ses-3" />);
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/learn/coaching'));
  });
});
