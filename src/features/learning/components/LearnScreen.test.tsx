import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import {
  COURSE_ONLY,
  liveClassAnswers,
  NEW_MEMBER,
  type HomeAnswers,
} from '@/features/portal/test-data';
import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  CATALOGUE,
  COURSE_COMPLETED,
  COURSE_PRODUCTS,
  COURSES_IN_PROGRESS,
  makeMyCourse,
  STRENGTH,
} from '../test-data';
import { LearnScreen } from './LearnScreen';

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
  apiBlob: jest.fn(),
}));
jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));

const mockApi = jest.mocked(api);

/** Monday 23 November 2026, mid-morning. */
const NOW = new Date(2026, 10, 23, 9, 0);

const BASE: HomeAnswers = {
  ...NEW_MEMBER,
  '/courses': { courses: CATALOGUE },
  '/products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
};

function answerWith(answers: HomeAnswers) {
  mockApi.mockImplementation(async (path) => {
    const answer = answers[path] ?? answers[path.split('?')[0] ?? ''];
    if (answer === undefined) throw new ApiError(404, { title: 'Not found', status: 404 });
    return answer;
  });
}

async function renderLearn(answers: HomeAnswers = BASE) {
  answerWith(answers);
  renderWithClient(<LearnScreen />);
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

const card = (name: string) => screen.getByRole('heading', { level: 3, name }).closest('li');

describe('LearnScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    mockApi.mockReset();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  afterEach(() => jest.useRealTimers());

  it('welcomes someone with no courses, with a free intro and every course (L·A1)', async () => {
    await renderLearn();

    const hero = screen.getByRole('region', { name: /Understand why your weight is stuck/ });
    expect(within(hero).getByRole('link', { name: 'Watch a free intro' })).toHaveAttribute(
      'href',
      '/learn/complete-metabolic-reset-course',
    );
    expect(screen.getByText('One payment, lifetime access')).toBeVisible();

    const list = screen.getByRole('region', { name: 'Pick where to start' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    expect(card('12-Week Metabolic Reset')).toHaveTextContent(/^Program \+ live coaching.*\$1,497/);
    expect(card('Complete Metabolic Reset Course')).toHaveTextContent(
      /Self-paced course.*13 modules · 48 lessons · 6h 40m\$297/,
    );
    expect(card('Strength at Home')).toHaveTextContent(/Mini course.*6 lessons · 52 min\$49/);
    expect(
      within(card('Strength at Home') as HTMLElement).getByRole('link', {
        name: 'Preview free: Strength at Home',
      }),
    ).toHaveAttribute('href', '/learn/strength-at-home');
  });

  it('filters by kind and by search, and links to courses and coaching', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderLearn();
    const list = () => screen.getByRole('region', { name: 'Pick where to start' });
    const titles = () =>
      within(list())
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent);

    await user.click(within(list()).getByRole('radio', { name: 'Short courses' }));
    expect(titles()).toEqual(['Metabolic Masterclass', 'Strength at Home']);
    await user.click(within(list()).getByRole('radio', { name: 'Programs' }));
    expect(titles()).toEqual(['12-Week Metabolic Reset']);
    await user.click(within(list()).getByRole('radio', { name: 'All · 4' }));

    const places = screen.getByRole('navigation', { name: 'Learn' });
    expect(within(places).getByRole('link', { name: 'All' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(places).getByRole('link', { name: 'Courses' })).toHaveAttribute(
      'href',
      '/learn?show=courses',
    );
    expect(within(places).getByRole('link', { name: 'Coaching' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );

    await user.type(screen.getByRole('searchbox', { name: 'Search for courses' }), 'strength');
    expect(titles()).toEqual(['Strength at Home']);
    expect(screen.queryByRole('region', { name: /Understand why/ })).not.toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText('No courses match “strengthzzz”')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(titles()).toHaveLength(4);
  });

  it('picks up the lesson they stopped at, with a course that pairs well (L·A7)', async () => {
    await renderLearn({ ...BASE, '/courses/mine': COURSES_IN_PROGRESS });

    const hero = screen.getByRole('region', { name: '6.2 The 10-minute walk after meals' });
    expect(hero).toHaveTextContent('Module 6 · Video · 8 min');
    expect(hero).toHaveTextContent('38% · 18 of 48 watched');
    expect(within(hero).getByRole('link', { name: 'Continue lesson' })).toHaveAttribute(
      'href',
      '/learn/complete-metabolic-reset-course/lessons/lesson-62',
    );

    const going = screen.getByRole('region', { name: 'In progress' });
    expect(
      within(going).getByRole('link', { name: 'Continue Complete Metabolic Reset Course' }),
    ).toHaveAttribute('href', '/learn/complete-metabolic-reset-course/lessons/lesson-62');
    const pairs = within(going).getByRole('listitem', { name: 'Metabolic Masterclass' });
    expect(pairs).toHaveTextContent('Pairs well');
    expect(pairs).toHaveTextContent('$97');

    const others = screen.getByRole('region', { name: 'Other courses' });
    expect(within(others).queryByText('Complete Metabolic Reset Course')).not.toBeInTheDocument();
    expect(within(others).queryByText('Metabolic Masterclass')).not.toBeInTheDocument();
  });

  it('celebrates a finished course and hands over its certificate (L·A8)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.mocked(apiBlob).mockResolvedValue({ blob: new Blob(['%PDF']), filename: 'cert.pdf' });
    await renderLearn({ ...BASE, '/courses/mine': COURSE_COMPLETED });
    // userEvent brings its own clipboard.
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');

    const hero = screen.getByRole('region', { name: 'Complete Metabolic Reset Course' });
    expect(hero).toHaveTextContent('Course complete · 17 Jan');
    expect(hero).toHaveTextContent('48 of 48 lessons watched. Your certificate is ready.');
    expect(within(hero).getByRole('figure', { name: 'Certificate RYH-CR-0417' })).toHaveTextContent(
      'Jane Test',
    );
    expect(screen.getByRole('region', { name: 'Completed' })).toHaveTextContent('Finished 17 Jan');

    await user.click(within(hero).getByRole('button', { name: 'Download certificate (PDF)' }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), 'cert.pdf'));
    await user.click(within(hero).getByRole('button', { name: 'Share' }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith('https://app.example.com/certificates/cert-2'),
    );
    expect(await screen.findByText('Link copied')).toBeVisible();
  });

  it('puts the program first for its members, with a link to coaching (L·M1)', async () => {
    await renderLearn({
      ...BASE,
      ...COURSE_ONLY,
      '/courses': { courses: CATALOGUE },
      '/products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
      '/courses/mine': {
        ...COURSES_IN_PROGRESS,
        inProgress: [
          makeMyCourse(),
          makeMyCourse({
            ...STRENGTH,
            progress: { percent: 50, completedLessons: 3, totalLessons: 6 },
          }),
        ],
      },
    });

    const coaching = screen.getByRole('region', { name: '12-Week Metabolic Reset' });
    expect(coaching).toHaveTextContent('Coaching · Week 6 of 12');
    // No class this week: nothing to join.
    expect(
      within(coaching).queryByRole('link', { name: 'Join live class' }),
    ).not.toBeInTheDocument();
    expect(within(coaching).getByRole('link', { name: 'Open coaching' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );
    expect(
      within(coaching)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      'Lessons4 lessons',
      expect.stringMatching(/^AssignmentDue /),
      'QuizCloses Sat 28 Nov',
    ]);

    const going = screen.getByRole('region', { name: 'Continue learning' });
    expect(going).toHaveTextContent('Included with coaching');
    expect(going).toHaveTextContent('50% · 3 of 6 watched');
    expect(within(going).queryByText('Pairs well')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Explore courses' })).not.toHaveTextContent(
      'Program + live coaching',
    );
  });

  it("says when this week's class is, and when it opens", async () => {
    await renderLearn({
      ...BASE,
      ...liveClassAnswers(NOW),
      '/courses': { courses: CATALOGUE },
      '/products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
    });

    const coaching = screen.getByRole('region', { name: '12-Week Metabolic Reset' });
    expect(coaching).toHaveTextContent(
      /Next live class today · 11:14 AM [^·]+ · Movement that fits/,
    );
    expect(coaching).toHaveTextContent('Join opens at 11:04 AM');
  });

  it('says when no course is published yet', async () => {
    await renderLearn({ ...BASE, '/courses': { courses: [] } });
    // The program is still there.
    expect(screen.getByRole('region', { name: 'Pick where to start' })).toHaveTextContent(
      '12-Week Metabolic Reset',
    );
  });

  it('lists the courses only, and starts with a search from another page', async () => {
    answerWith({ ...BASE, '/courses': { courses: [] } });
    const { unmount } = renderWithClient(<LearnScreen isCoursesOnly />);
    expect(await screen.findByText('Courses are on their way')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    unmount();

    answerWith(BASE);
    renderWithClient(<LearnScreen initialSearch="strength" />);
    expect(await screen.findByRole('searchbox', { name: 'Search for courses' })).toHaveValue(
      'strength',
    );
    const list = await screen.findByRole('region', { name: 'Pick where to start' });
    expect(
      within(list)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Strength at Home']);
  });

  it('offers to try again when the courses fail to load', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith({ ...BASE, '/courses': undefined });
    renderWithClient(<LearnScreen />);

    expect(await screen.findByText("We couldn't load your courses")).toBeVisible();
    answerWith(BASE);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Pick where to start' })).toBeVisible();
  });
});
