import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ProgramWeek } from '@/features/enrollment';
import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeClassLobby, makeReplayPlay } from '../../test-data';
import { ClassEnded } from './ClassEnded';
import { ReplayScreen } from './ReplayScreen';

type Handler = (data: { seconds: number }) => void;
const mockPlayers: { emit: (event: string, seconds: number) => void }[] = [];

jest.mock('@vimeo/player', () => ({
  __esModule: true,
  default: class {
    handlers = new Map<string, Handler>();
    setCurrentTime = jest.fn(() => Promise.resolve());
    play = jest.fn(() => Promise.resolve());
    constructor() {
      mockPlayers.push(this);
    }
    on(event: string, handler: Handler) {
      this.handlers.set(event, handler);
    }
    off(event: string) {
      this.handlers.delete(event);
    }
    emit(event: string, seconds: number) {
      this.handlers.get(event)?.({ seconds });
    }
  },
}));
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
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
const WEEK_3: ProgramWeek = {
  week: 3,
  title: 'Meal timing & cravings',
  classAt: '2027-01-27T00:00:00.000Z',
  sessionId: 'ses-3',
  live: 'attended',
  assignment: { title: '3-day meal timing log', dueAt: '2027-02-01T04:59:00.000Z', status: 'due' },
  quiz: {
    title: 'Week 3 check-in',
    closesAt: '2027-01-30T04:59:00.000Z',
    status: 'open',
    scorePercent: null,
  },
  lessons: [],
  contentOpen: true,
};
const ENROLMENT = makeEnrolment({
  weeks: [WEEK_3],
  stats: {
    classesAttended: 3,
    classesHeld: 3,
    assignmentsSubmitted: 2,
    assignmentsReviewed: 1,
    quizAveragePercent: 90,
  },
});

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

beforeEach(() => {
  mockApi.mockReset();
  mockPlayers.length = 0;
  jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
});

describe('ClassEnded', () => {
  const lobby = makeClassLobby('2027-01-27T00:00:00.000Z', {
    state: 'ended',
    you: { attended: true, rating: null },
  });

  it('thanks them, lists the rest of the week and saves a rating (MT·07)', async () => {
    const user = userEvent.setup();
    answerWith({
      ...MEMBER,
      'GET /coaching/sessions/ses-3': lobby,
      'PUT /coaching/sessions/ses-3/rating': { rating: 4 },
    });
    renderWithClient(<ClassEnded sessionId="ses-3" />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Thanks for joining, Jane' }),
    ).toBeVisible();
    expect(screen.getByText(/1 h · You attended 3 of 3 classes so far/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Start assignment' })).toHaveAttribute(
      'href',
      '/learn/coaching/assignments/3',
    );
    expect(screen.getByRole('link', { name: 'Take quiz' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes/3',
    );
    expect(screen.getByText("Replay of tonight's class")).toBeVisible();

    const rating = screen.getByRole('group', { name: "How useful was tonight's class?" });
    await user.click(within(rating).getByRole('radio', { name: '4 stars' }));
    expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-3/rating', {
      method: 'PUT',
      body: { rating: 4 },
    });
    expect(await screen.findByText(/your rating helps/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to coaching' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );
  });

  it('says they need to have joined to rate', async () => {
    const user = userEvent.setup();
    answerWith({
      ...MEMBER,
      'GET /coaching/sessions/ses-3': lobby,
      'PUT /coaching/sessions/ses-3/rating': new ApiError(409, {
        title: 'Join first',
        status: 409,
        code: 'not_attended',
      }),
    });
    renderWithClient(<ClassEnded sessionId="ses-3" />);

    await user.click(await screen.findByRole('radio', { name: '2 stars' }));
    expect(await screen.findByText('Join the class before rating it.')).toBeVisible();
  });

  it('offers to try again when it fails to load', async () => {
    const user = userEvent.setup();
    answerWith({
      ...MEMBER,
      'GET /coaching/sessions/ses-3': new ApiError(503, { title: 'Down', status: 503 }),
    });
    renderWithClient(<ClassEnded sessionId="ses-3" />);

    expect(await screen.findByText("We couldn't load the class")).toBeVisible();
    answerWith({ ...MEMBER, 'GET /coaching/sessions/ses-3': lobby });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Thanks for joining',
    );
  });
});

describe('ReplayScreen', () => {
  it("opens at a note's moment instead of where they left off", async () => {
    answerWith({ ...MEMBER, 'POST /coaching/sessions/ses-2/replay': makeReplayPlay() });
    renderWithClient(<ReplayScreen sessionId="ses-2" startAt={125} />);

    expect(await screen.findByTitle('Week 2 · Blood sugar basics')).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/900002?h=abc#t=125s',
    );
    expect(screen.getByText(/58 min · Starting at 2:05 ·/)).toBeVisible();
  });

  it('plays from where they left off, with the slides and a searchable transcript', async () => {
    const user = userEvent.setup();
    answerWith({
      ...MEMBER,
      'POST /coaching/sessions/ses-2/replay': makeReplayPlay(),
      'PUT /coaching/sessions/ses-2/replay/progress': { positionSeconds: 2415, watched: false },
      'GET /coaching/sessions/ses-2/transcript': {
        sessionId: 'ses-2',
        title: 'Blood sugar basics',
        text: 'Dr. Dieter: Welcome back.\nAmara O.: What about fruit?\nDr. Dieter: Fruit is fine with protein.',
      },
    });
    renderWithClient(<ReplayScreen sessionId="ses-2" />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Week 2 · Blood sugar basics' }),
    ).toBeVisible();
    expect(screen.getByTitle('Week 2 · Blood sugar basics')).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/900002?h=abc#t=2400s',
    );
    expect(
      screen.getByText(/58 min · Picking up at 40 min · Available until 30 Mar 2028/),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Week 2 slides.pdf/ })).toHaveAttribute(
      'href',
      'https://files.example.com/week-2-slides.pdf',
    );
    const transcript = screen.getByRole('region', { name: 'Transcript' });
    expect(await within(transcript).findByText('Dr. Dieter: Welcome back.')).toBeVisible();
    await user.type(within(transcript).getByRole('searchbox'), 'fruit');
    expect(within(transcript).getAllByRole('listitem')).toHaveLength(2);
    await user.type(within(transcript).getByRole('searchbox'), 'zzz');
    expect(within(transcript).getByText('Nothing matches “fruitzzz”.')).toBeVisible();

    await waitFor(() => expect(mockPlayers).toHaveLength(1));
    const player = mockPlayers[0]!;
    act(() => player.emit('timeupdate', 2400));
    act(() => player.emit('timeupdate', 2416));
    await waitFor(() =>
      expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-2/replay/progress', {
        method: 'PUT',
        body: { positionSeconds: 2416 },
      }),
    );
    act(() => player.emit('pause', 2420));
    await waitFor(() =>
      expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-2/replay/progress', {
        method: 'PUT',
        body: { positionSeconds: 2420 },
      }),
    );
  });

  it('saves a note at the moment of the recording, and plays from one', async () => {
    const user = userEvent.setup();
    answerWith({
      ...MEMBER,
      'POST /coaching/sessions/ses-2/replay': makeReplayPlay(),
      'GET /coaching/notes': {
        classes: [
          {
            sessionId: 'ses-2',
            week: 2,
            title: 'Blood sugar basics',
            startsAt: '2027-01-20T00:00:00.000Z',
            replayReady: true,
            notes: [
              {
                id: 'k-1',
                at: 125,
                atLabel: '2:05',
                body: 'Fruit with protein.',
                createdAt: '2027-01-21T00:00:00.000Z',
                updatedAt: '2027-01-21T00:00:00.000Z',
              },
            ],
          },
        ],
      },
      'POST /coaching/sessions/ses-2/notes': {},
    });
    renderWithClient(<ReplayScreen sessionId="ses-2" />);

    const notes = within(await screen.findByRole('region', { name: 'Notes' }));
    // Not played yet: the moment the recording opens at.
    expect(notes.getByText('40:00')).toBeVisible();
    await waitFor(() => expect(mockPlayers).toHaveLength(1));
    act(() => mockPlayers[0]!.emit('timeupdate', 2416.4));
    await user.type(notes.getByRole('textbox', { name: 'Add a note' }), 'Walk');
    await user.click(notes.getByRole('button', { name: 'Save note' }));
    await waitFor(() =>
      expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-2/notes', {
        method: 'POST',
        body: { body: 'Walk', at: 2416 },
      }),
    );

    await user.click(await notes.findByRole('button', { name: 'Play from 2:05' }));
    expect(mockPlayers[0]).toHaveProperty('setCurrentTime.mock.calls', [[125]]);
  });

  it('says when there is no transcript', async () => {
    answerWith({
      ...MEMBER,
      'POST /coaching/sessions/ses-2/replay': makeReplayPlay({ slides: null, positionSeconds: 0 }),
    });
    renderWithClient(<ReplayScreen sessionId="ses-2" />);

    expect(await screen.findByText("There's no transcript for this class.")).toBeVisible();
    expect(screen.getByTitle('Week 2 · Blood sugar basics')).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/900002?h=abc',
    );
  });

  it.each([
    ['replay_not_ready', 'This replay isn’t ready yet'],
    ['replay_expired', 'This replay is no longer available'],
  ])('explains %s', async (code, title) => {
    answerWith({
      ...MEMBER,
      'POST /coaching/sessions/ses-2/replay': new ApiError(409, { title: 'No', status: 409, code }),
    });
    renderWithClient(<ReplayScreen sessionId="ses-2" />);

    expect(await screen.findByText(title)).toBeVisible();
    expect(screen.getAllByRole('link', { name: 'Back to replays' })[0]).toHaveAttribute(
      'href',
      '/learn/coaching/replays',
    );
  });

  it('offers to try again when the replay fails to load', async () => {
    const user = userEvent.setup();
    answerWith({
      ...MEMBER,
      'POST /coaching/sessions/ses-2/replay': new ApiError(503, { title: 'Down', status: 503 }),
    });
    renderWithClient(<ReplayScreen sessionId="ses-2" />);

    expect(await screen.findByText("We couldn't load the replay")).toBeVisible();
    answerWith({
      ...MEMBER,
      'POST /coaching/sessions/ses-2/replay': makeReplayPlay({ transcriptAvailable: false }),
    });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Week 2 · Blood sugar basics' }),
    ).toBeVisible();
  });
});
