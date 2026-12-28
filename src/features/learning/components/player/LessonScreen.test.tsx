import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { openExternalPage } from '@/lib/navigate';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import type { Lesson, Note } from '../../schemas';
import { makeCertificate, makeCourseDetail, makeLesson } from '../../test-data';
import { LessonScreen } from './LessonScreen';

type Handler = (data: { seconds: number }) => void;
const mockPlayers: { emit: (event: string, seconds: number) => void; setCurrentTime: jest.Mock }[] =
  [];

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

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
  apiBlob: jest.fn(),
}));
jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));
jest.mock('@/lib/navigate', () => ({ openExternalPage: jest.fn() }));

const SLUG = 'complete-metabolic-reset-course';
const BASE = `/courses/${SLUG}`;
const LESSON = `${BASE}/lessons/lesson-12`;
const mockApi = jest.mocked(api);

const OWNED = makeCourseDetail({
  access: { hasAccess: true, source: 'purchase' },
  modules: makeCourseDetail().modules.map((module) => ({
    ...module,
    lessons: module.lessons.map((lesson) => ({ ...lesson, locked: false })),
  })),
  progress: {
    percent: 38,
    completedLessons: 18,
    totalLessons: 48,
    minutesLeft: 249,
    nextLessonId: 'lesson-12',
    finished: false,
    streakDays: 5,
  },
});

function videoLesson(overrides: Partial<Lesson> = {}): Lesson {
  return makeLesson('lesson-12', {
    lesson: {
      id: 'lesson-12',
      number: '6.2',
      title: 'The 10-minute walk after meals',
      kind: 'video',
      minutes: 8,
      module: { id: 'module-6', number: 6, title: 'Movement that fits your life' },
    },
    freePreview: false,
    body: 'Walk **after** your biggest meal.',
    completed: false,
    previous: { id: 'lesson-11', title: 'Why movement matters', locked: false },
    next: { id: 'lesson-13', title: 'Strength basics', locked: false },
    tabs: { transcriptLines: 3, resources: 1, notes: 1 },
    saveProgress: true,
    ...overrides,
  });
}

const NOTE: Note = {
  id: 'note-1',
  lessonId: 'lesson-12',
  lessonTitle: 'The 10-minute walk after meals',
  atSeconds: 42,
  at: '0:42',
  body: 'Walk within 30 minutes of finishing dinner.',
  createdAt: '2026-12-16T10:00:00.000Z',
};

type Route = (body: unknown) => unknown;
let routes: Record<string, Route>;

function answer(overrides: Record<string, Route> = {}) {
  routes = {
    [`GET ${BASE}`]: () => OWNED,
    [`GET ${LESSON}`]: () => videoLesson(),
    [`GET ${BASE}/notes`]: () => ({ notes: [NOTE] }),
    [`GET ${LESSON}/transcript`]: () => ({
      language: 'en',
      lines: [
        { at: 0, time: '0:00', text: 'Welcome back.' },
        { at: 42, time: '0:42', text: 'Walk within thirty minutes.' },
        { at: 134, time: '2:14', text: 'A short walk helps your muscles.' },
      ],
    }),
    [`GET ${LESSON}/resources`]: () => ({
      resources: [
        {
          id: 'f1',
          name: 'Walk log.pdf',
          bytes: 860_000,
          contentType: 'application/pdf',
          url: 'https://files.example.com/f1',
        },
      ],
    }),
    [`PUT ${LESSON}/progress`]: () => ({
      positionSeconds: 30,
      completed: false,
      certificate: null,
    }),
    [`POST ${LESSON}/complete`]: () => ({
      completed: true,
      nextLessonId: 'lesson-13',
      certificate: null,
    }),
    [`POST ${LESSON}/notes`]: (body) => ({ ...NOTE, id: 'note-2', ...(body as object) }),
    [`GET ${BASE}/workbook`]: () => ({
      id: 'w',
      name: 'Workbook.pdf',
      bytes: 1,
      url: 'https://files.example.com/w',
    }),
    'PATCH /courses/notes/note-1': (body) => ({ ...NOTE, ...(body as object) }),
    'DELETE /courses/notes/note-1': () => undefined,
    ...overrides,
  };
  mockApi.mockImplementation(async (path, options) => {
    const route = routes[`${options?.method ?? 'GET'} ${path.split('?')[0]}`];
    if (!route) throw new ApiError(404, { status: 404, code: 'not_found' });
    return route(options?.body);
  });
}

const calls = (method: string, path: string) =>
  mockApi.mock.calls.filter(
    ([url, options]) => (options?.method ?? 'GET') === method && url === path,
  );

async function renderLesson() {
  renderWithClient(<LessonScreen slug={SLUG} lessonId="lesson-12" />);
  await screen.findByRole('heading', { level: 1, name: 'The 10-minute walk after meals' });
  // The player connects once the library has loaded.
  await waitFor(() => expect(mockPlayers).toHaveLength(1));
  return mockPlayers[0]!;
}

const tab = (name: RegExp | string) => screen.getByRole('tab', { name });

describe('LessonScreen', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPlayers.length = 0;
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    user = userEvent.setup();
    answer();
  });

  it("opens the video at a note's moment instead of where they left off", async () => {
    answer();
    renderWithClient(<LessonScreen slug={SLUG} lessonId="lesson-12" startAt={42} />);

    const video = await screen.findByTitle(/The 10-minute walk after meals$/);
    expect(video).toHaveAttribute('src', expect.stringMatching(/^[^#]+#t=42s$/));
  });

  it('plays the lesson with where they are in the course (L·A5)', async () => {
    await renderLesson();

    expect(screen.getByTitle('6.2 The 10-minute walk after meals')).toHaveAttribute(
      'src',
      expect.stringContaining('player.vimeo.com'),
    );
    expect(screen.getByRole('banner')).toHaveTextContent('Complete Metabolic Reset Course');
    expect(screen.getByRole('banner')).toHaveTextContent('Module 6 · Movement that fits your life');
    expect(screen.getByRole('banner')).toHaveTextContent('38% complete · 18 of 48');
    expect(screen.getByRole('link', { name: 'Exit to Course' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}`,
    );
    expect(screen.getByText('Lesson 6.2 · Video · 8 min')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Course progress' })).toHaveTextContent(
      '18 of 48 lessons watched4h 9m left · 5-day streak',
    );
    expect(screen.getByText('Certificate unlocks at 100%')).toBeVisible();
    expect(screen.getByRole('link', { name: /Previous/ })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-11`,
    );
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual([
      'Overview',
      'Notes · 1',
      'Transcript',
      'Resources · 1',
    ]);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Walk after your biggest meal.');
  });

  it('saves where they are every 15 seconds, and on pause', async () => {
    const player = await renderLesson();

    act(() => player.emit('timeupdate', 10));
    act(() => player.emit('timeupdate', 20));
    expect(calls('PUT', `${LESSON}/progress`)).toHaveLength(0);
    act(() => player.emit('timeupdate', 25.4));
    await waitFor(() => expect(calls('PUT', `${LESSON}/progress`)).toHaveLength(1));
    expect(calls('PUT', `${LESSON}/progress`)[0]?.[1]?.body).toEqual({ positionSeconds: 25 });

    act(() => player.emit('pause', 31));
    await waitFor(() => expect(calls('PUT', `${LESSON}/progress`)).toHaveLength(2));
  });

  it('hands over the certificate when the last video finishes the course', async () => {
    answer({
      [`PUT ${LESSON}/progress`]: () => ({
        positionSeconds: 450,
        completed: true,
        certificate: makeCertificate({ id: 'cert-9' }),
      }),
    });
    const player = await renderLesson();

    act(() => player.emit('ended', 450));
    expect(await screen.findByText('Course complete: your certificate is ready')).toBeVisible();
  });

  it('marks the lesson watched and moves on', async () => {
    await renderLesson();

    await user.click(screen.getByRole('button', { name: /Mark as watched · Next/ }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(`/learn/${SLUG}/lessons/lesson-13`));
    expect(calls('POST', `${LESSON}/complete`)).toHaveLength(1);
  });

  it('just moves on once it is watched, and sends a locked next lesson to unlocking', async () => {
    answer({
      [`GET ${LESSON}`]: () =>
        videoLesson({ completed: true, next: { id: 'lesson-13', title: 'Next', locked: true } }),
    });
    await renderLesson();

    await user.click(screen.getByRole('button', { name: /Unlock the course/ }));
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(`/learn/${SLUG}/unlock`));
    expect(calls('POST', `${LESSON}/complete`)).toHaveLength(0);
  });

  it('says so when marking it fails, and on the last lesson brings the certificate', async () => {
    answer({
      [`GET ${LESSON}`]: () => videoLesson({ next: null }),
      [`POST ${LESSON}/complete`]: () => {
        throw new ApiError(503, { status: 503 });
      },
    });
    await renderLesson();
    await user.click(screen.getByRole('button', { name: 'Mark as watched' }));
    expect(await screen.findByText("That lesson wasn't marked as done")).toBeVisible();

    routes[`POST ${LESSON}/complete`] = () => ({
      completed: true,
      nextLessonId: null,
      certificate: makeCertificate(),
    });
    await user.click(screen.getByRole('button', { name: 'Mark as watched' }));
    expect(await screen.findByText('Course complete: your certificate is ready')).toBeVisible();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('keeps "Mark as watched" off until the video has really been watched', async () => {
    const watching = (remainingSeconds: number) => ({
      watchedSeconds: 480 - remainingSeconds,
      requiredSeconds: 480,
      remainingSeconds,
      canMarkWatched: remainingSeconds === 0,
    });
    answer({
      [`GET ${LESSON}`]: () => videoLesson({ watch: watching(240) }),
      [`PUT ${LESSON}/progress`]: () => ({
        positionSeconds: 460,
        completed: false,
        watch: watching(30),
        certificate: null,
      }),
    });
    const player = await renderLesson();

    const mark = screen.getByRole('button', { name: /Mark as watched · Next/ });
    expect(mark).toBeDisabled();
    expect(mark).toHaveAccessibleDescription('Watch 4 more minutes to finish.');

    // Each save brings the server's count: the hint follows it.
    act(() => player.emit('pause', 460));
    expect(
      await screen.findByText('Watch to the end to finish: about a minute to go.'),
    ).toBeVisible();

    routes[`PUT ${LESSON}/progress`] = () => ({
      positionSeconds: 480,
      completed: false,
      watch: watching(0),
      certificate: null,
    });
    act(() => player.emit('ended', 480));
    await waitFor(() => expect(mark).toBeEnabled());
    expect(screen.queryByText(/more minutes/)).not.toBeInTheDocument();
  });

  it('says how much is left when the server still refuses to mark it', async () => {
    answer({
      [`POST ${LESSON}/complete`]: () => {
        throw new ApiError(409, {
          status: 409,
          code: 'lesson_not_watched',
          watchedSeconds: 200,
          requiredSeconds: 480,
          remainingSeconds: 280,
        });
      },
    });
    await renderLesson();

    await user.click(screen.getByRole('button', { name: /Mark as watched · Next/ }));

    expect(await screen.findByText('Keep watching to finish')).toBeVisible();
    expect(screen.getByRole('button', { name: /Mark as watched · Next/ })).toBeDisabled();
    expect(screen.getAllByText('Watch 5 more minutes to finish.').length).toBeGreaterThan(0);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('keeps notes at the moment they were started, and lets them be changed (L·A5)', async () => {
    const player = await renderLesson();
    await user.click(tab('Notes · 1'));

    act(() => player.emit('timeupdate', 134));
    const box = screen.getByRole('textbox', { name: 'Add a note' });
    await user.click(box);
    act(() => player.emit('timeupdate', 150));
    await user.type(box, 'Try it for 5 days');
    expect(screen.getByText('2:14')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Save note' }));
    await waitFor(() =>
      expect(calls('POST', `${LESSON}/notes`)[0]?.[1]?.body).toEqual({
        body: 'Try it for 5 days',
        atSeconds: 134,
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Play from 0:42' }));
    expect(player.setCurrentTime).toHaveBeenCalledWith(42);

    await user.click(screen.getByRole('button', { name: /^Edit note/ }));
    const edit = screen.getByRole('textbox', { name: 'Edit note' });
    await user.clear(edit);
    await user.type(edit, 'Walk after dinner');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(calls('PATCH', '/courses/notes/note-1')[0]?.[1]?.body).toEqual({
        body: 'Walk after dinner',
      }),
    );

    await user.click(screen.getByRole('button', { name: /^Edit note/ }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(calls('DELETE', '/courses/notes/note-1')).toHaveLength(1));
  });

  it('shows every lesson’s notes, links to their lessons, and downloads them', async () => {
    answer({
      [`GET ${BASE}/notes`]: () => ({
        notes: [NOTE, { ...NOTE, id: 'note-3', lessonId: 'lesson-11', lessonTitle: 'Why' }],
      }),
    });
    jest.mocked(apiBlob).mockResolvedValue({ blob: new Blob(['x']), filename: 'notes.txt' });
    await renderLesson();
    await user.click(tab('Notes · 1'));

    expect(
      screen.getAllByRole('listitem').filter((i) => i.textContent?.includes('Walk')),
    ).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'All lessons · 2' }));
    expect(screen.getByRole('link', { name: 'Open the lesson at 0:42' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-11?t=42`,
    );
    await user.click(screen.getByRole('button', { name: 'Download notes' }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), 'notes.txt'));
  });

  it('follows the video in the transcript, and a line jumps there (L·A6)', async () => {
    jest.mocked(apiBlob).mockResolvedValue({ blob: new Blob(['x']) });
    const player = await renderLesson();
    await user.click(tab('Transcript'));

    const list = await screen.findByRole('list', { name: 'Transcript' });
    act(() => player.emit('timeupdate', 140));
    expect(within(list).getByRole('button', { current: true })).toHaveTextContent(
      '2:14A short walk helps your muscles.',
    );

    await user.click(within(list).getByRole('button', { name: /Walk within thirty minutes/ }));
    expect(player.setCurrentTime).toHaveBeenCalledWith(42);

    await user.type(screen.getByRole('searchbox', { name: 'Search this transcript' }), 'muscles');
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Auto-scroll on' }));
    expect(screen.getByRole('button', { name: 'Auto-scroll off' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'Download .txt' }));
    await waitFor(() =>
      expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), `${SLUG}-transcript.txt`),
    );
  });

  it('lists the lesson’s files and opens the workbook', async () => {
    await renderLesson();
    await user.click(tab('Resources · 1'));

    expect(await screen.findByRole('link', { name: /Walk log\.pdf/ })).toHaveAttribute(
      'href',
      'https://files.example.com/f1',
    );
    await user.click(screen.getByRole('button', { name: 'Course workbook' }));
    await waitFor(() =>
      expect(openExternalPage).toHaveBeenCalledWith('https://files.example.com/w'),
    );
  });

  it('shows a reading as text, with no transcript', async () => {
    answer({
      [`GET ${LESSON}`]: () =>
        videoLesson({
          player: null,
          lesson: { ...videoLesson().lesson, kind: 'reading' },
          body: '# Your starting point\n\n- Weigh in\n- Measure your waist',
          tabs: { transcriptLines: 0, resources: 0, notes: 0 },
        }),
    });
    renderWithClient(<LessonScreen slug={SLUG} lessonId="lesson-12" />);

    const reading = await screen.findByRole('article', { name: 'Reading' });
    expect(within(reading).getByRole('heading', { name: 'Your starting point' })).toBeVisible();
    expect(within(reading).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Lesson 6.2 · Reading · 8 min')).toBeVisible();
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Notes', 'Resources']);
    expect(screen.getByRole('button', { name: /Mark as done · Next/ })).toBeVisible();
  });

  it('moves between tabs with the arrow keys', async () => {
    await renderLesson();
    const first = tab('Overview');
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowLeft' });
    expect(tab('Resources · 1')).toHaveFocus();
    fireEvent.keyDown(tab('Resources · 1'), { key: 'Home' });
    expect(tab('Overview')).toHaveFocus();
    fireEvent.keyDown(tab('Overview'), { key: 'End' });
    fireEvent.keyDown(tab('Resources · 1'), { key: 'ArrowRight' });
    expect(tab('Overview')).toHaveAttribute('aria-selected', 'true');
  });

  it.each([
    ['course_locked', 403, 'This lesson is part of the full course'],
    ['video_not_ready', 409, "This lesson's video is still being prepared"],
    ['lesson_not_found', 404, "We couldn't find this lesson"],
    ['unavailable', 500, "We couldn't load this lesson"],
  ])('explains a lesson it can’t show (%s)', async (code, status, title) => {
    answer({
      [`GET ${LESSON}`]: () => {
        throw new ApiError(status, { status, code });
      },
    });
    renderWithClient(<LessonScreen slug={SLUG} lessonId="lesson-12" />);

    expect(await screen.findByText(title, {}, { timeout: 5000 })).toBeVisible();
  });
});
