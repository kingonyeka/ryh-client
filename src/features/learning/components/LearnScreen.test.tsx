import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { NEW_MEMBER, type HomeAnswers } from '@/features/portal/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  CATALOGUE,
  COURSE_COMPLETED,
  COURSE_PRODUCTS,
  COURSES_IN_PROGRESS,
  FINISHED_COURSE,
  makeCourse,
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

const mockApi = jest.mocked(api);

/** Monday 23 November 2026, mid-morning. */
const NOW = new Date(2026, 10, 23, 9, 0);

const BASE: HomeAnswers = {
  ...NEW_MEMBER,
  '/courses': { courses: CATALOGUE },
  '/products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
};

const ENROLMENT = makeEnrolment({
  comingUp: [
    { kind: 'class', at: '2026-11-25T00:00:00.000Z', title: 'Live class', detail: null, week: 6 },
    {
      kind: 'assignment_due',
      at: '2026-11-29T17:00:00.000Z',
      title: 'Movement log',
      detail: null,
      week: 6,
    },
    {
      kind: 'quiz_closes',
      at: '2026-11-27T17:00:00.000Z',
      title: 'Week 6 check-in',
      detail: null,
      week: 6,
    },
  ],
  replays: [
    {
      sessionId: 'ses-5',
      week: 5,
      title: 'Sleep and hunger',
      startsAt: '2026-11-18T00:00:00.000Z',
      durationSeconds: 3600,
      thumbnailUrl: null,
    },
  ],
});

/** In the program, with two courses going (LV·01). */
const MEMBER: HomeAnswers = {
  ...BASE,
  '/coaching/me': makeMe({
    hold: null,
    currentEnrolmentId: ENROLMENT.id,
    enrolments: [
      {
        id: ENROLMENT.id,
        status: 'active',
        state: 'running',
        cohort: { id: 'co1', name: 'Fall 2026', startsOn: '2026-10-20' },
      },
    ],
  }),
  [`/coaching/enrolments/${ENROLMENT.id}`]: ENROLMENT,
  '/courses/mine': {
    ...COURSES_IN_PROGRESS,
    inProgress: [
      makeMyCourse(),
      makeMyCourse({
        ...STRENGTH,
        progress: { percent: 50, completedLessons: 3, totalLessons: 6 },
      }),
    ],
    counts: { inProgress: 2, completed: 0, notStarted: 0 },
    certificatesEarned: 3,
  },
};

function answerWith(answers: HomeAnswers) {
  mockApi.mockImplementation(async (path) => {
    const answer = answers[path] ?? answers[path.split('?')[0] ?? ''];
    if (answer === undefined) throw new ApiError(404, { title: 'Not found', status: 404 });
    return answer;
  });
}

async function renderLearn(answers: HomeAnswers = BASE, props = {}) {
  answerWith(answers);
  renderWithClient(<LearnScreen {...props} />);
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

const tile = (name: string) => screen.getByRole('heading', { level: 3, name }).closest('li');
const section = (name: string | RegExp) => screen.getByRole('region', { name });

describe('LearnScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    mockApi.mockReset();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  afterEach(() => jest.useRealTimers());

  it('welcomes a new member with a free intro, empty tabs and coaching (LV·06)', async () => {
    await renderLearn();

    const week = section('Your learning this week');
    expect(week).toHaveTextContent('No streak yet');
    expect(week).toHaveTextContent('Watch one lesson to start your streak');
    expect(week).toHaveTextContent('0 lessons');
    expect(week).toHaveTextContent('None yet');
    expect(within(week).getByRole('link', { name: 'How to earn' })).toHaveAttribute(
      'href',
      '/certificates',
    );
    expect(within(week).getByText('Monday: today')).toBeInTheDocument();

    const hero = section(/Understand why your weight is stuck/);
    expect(within(hero).getByRole('link', { name: 'Watch a free intro' })).toHaveAttribute(
      'href',
      '/learn/complete-metabolic-reset-course',
    );

    expect(screen.getByRole('tab', { name: 'In progress 0' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveTextContent("You haven't started a course yet");
    expect(within(panel).getByRole('link', { name: 'Browse courses' })).toHaveAttribute(
      'href',
      '#course-list',
    );

    const pitch = section('Go further with live coaching');
    expect(pitch).toHaveTextContent('Every week');
    expect(within(pitch).getByRole('link', { name: 'See coaching' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );
    expect(within(pitch).getByRole('link', { name: 'Book a Fit call' })).toHaveAttribute(
      'href',
      '/book?option=fit',
    );

    const explore = section('Explore courses');
    expect(within(explore).getAllByRole('listitem')).toHaveLength(3);
    expect(tile('Complete Metabolic Reset Course')).toHaveTextContent(
      /Locked.*Self-paced.*13 modules · 48 lessons · 6h 40m\$297View course/,
    );
    // No picture: the panel with the title.
    expect(tile('Strength at Home')).toHaveTextContent(/^Strength at HomeLocked/);

    const places = screen.getByRole('navigation', { name: 'Learn' });
    expect(
      within(places)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['All', 'Coaching', 'Courses']);
    expect(within(places).getByRole('link', { name: 'All' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(places).getByRole('link', { name: 'Courses' })).toHaveAttribute(
      'href',
      '/learn?view=courses',
    );
  });

  it("shows a member's coaching, their courses in tabs, and what each empty tab says (LV·01, 07, 08)", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderLearn(MEMBER);

    const week = section('Your learning this week');
    expect(week).toHaveTextContent('5-day streak');
    expect(week).toHaveTextContent('Watch one lesson today to make it 6');
    expect(week).toHaveTextContent('4 lessons · 38 min');
    expect(week).toHaveTextContent('3 earned');
    expect(within(week).getByRole('link', { name: 'View all' })).toHaveAttribute(
      'href',
      '/certificates',
    );

    const coaching = section('12-Week Metabolic Reset');
    expect(
      screen.getByRole('heading', { name: 'Your Live Coaching with Dr. Dieter' }),
    ).toBeVisible();
    expect(coaching).toHaveTextContent('Coaching · Week 6 of 12');
    expect(coaching).toHaveTextContent(/Next live class .* · Movement that fits your life/);
    expect(within(coaching).getByRole('link', { name: 'Join live class' })).toHaveAttribute(
      'href',
      '/learn/coaching/classes/ses-6',
    );
    expect(within(coaching).getByRole('link', { name: /^Assignment Due/ })).toHaveAttribute(
      'href',
      '/learn/coaching/assignments',
    );
    expect(within(coaching).getByRole('link', { name: /^Quiz Closes/ })).toBeVisible();
    expect(within(coaching).getByRole('link', { name: 'Replay Week 5 is ready' })).toHaveAttribute(
      'href',
      '/learn/coaching/replays',
    );
    expect(
      screen.queryByRole('region', { name: 'Go further with live coaching' }),
    ).not.toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Pick up where you left off' })).toBeVisible();
    const panel = () => screen.getByRole('tabpanel');
    expect(tile('Strength at Home')).toHaveTextContent('50% · 3 of 6 lessons');
    expect(
      within(panel()).getByRole('link', { name: 'Continue Complete Metabolic Reset Course' }),
    ).toHaveAttribute('href', '/learn/complete-metabolic-reset-course/lessons/lesson-62');
    expect(panel()).toHaveTextContent('Short courses pair well with your coaching');
    expect(screen.getByText('Last opened first')).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'Completed 0' }));
    expect(panel()).toHaveTextContent(
      "You're 50% through Strength at Home. Finish its last 3 lessons to earn another certificate.",
    );
    expect(within(panel()).getByRole('link', { name: 'How certificates work' })).toHaveAttribute(
      'href',
      '/certificates',
    );
    expect(within(panel()).getByRole('link', { name: 'Continue course' })).toHaveAttribute(
      'href',
      '/learn/strength-at-home',
    );

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Not started 0' })).toHaveFocus();
    expect(panel()).toHaveTextContent("You've opened every course you own");
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'In progress 2' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Not started 0' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('shows completed and not-started courses, and the coaching certificate (LV·02, LV·03)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const included = makeMyCourse({
      ...STRENGTH,
      accessSource: 'program',
      progress: { percent: 0, completedLessons: 0, totalLessons: 6, nextLessonId: 'lesson-11' },
    });
    await renderLearn({
      ...MEMBER,
      '/courses/mine': {
        ...COURSES_IN_PROGRESS,
        completed: [FINISHED_COURSE],
        notStarted: [included],
        counts: { inProgress: 1, completed: 1, notStarted: 1 },
      },
    });

    await user.click(screen.getByRole('tab', { name: 'Completed 1' }));
    const finished = tile('Complete Metabolic Reset Course');
    expect(finished).toHaveTextContent(/Completed.*Completed 20 Nov 2026/);
    expect(
      within(finished as HTMLElement).getByRole('link', {
        name: 'View certificate: Complete Metabolic Reset Course',
      }),
    ).toHaveAttribute('href', '/certificates/cert-2');
    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      "Unlocks when you finish week 12 of the 12-Week Metabolic Reset. You're on week 6.",
    );
    expect(screen.getByText('Recently finished first')).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'Not started 1' }));
    expect(tile('Strength at Home')).toHaveTextContent(
      /Included with your program.*Included with your program/,
    );
    expect(screen.getByRole('link', { name: 'Start course: Strength at Home' })).toHaveAttribute(
      'href',
      '/learn/strength-at-home/lessons/lesson-11',
    );
  });

  it('celebrates a course finished this week and takes a rating (LV·05)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderLearn({ ...BASE, '/courses/mine': COURSE_COMPLETED });

    expect(section('Your learning this week')).toHaveTextContent(
      'You learned today. Come back tomorrow to keep it going',
    );
    const band = section('You finished Complete Metabolic Reset Course');
    expect(band).toHaveTextContent('Course complete · 20 Nov 2026');
    expect(band).toHaveTextContent(
      '13 modules · 48 lessons. Your certificate RYH-CR-0417 is ready to download and share.',
    );
    expect(within(band).getByRole('link', { name: 'View certificate' })).toHaveAttribute(
      'href',
      '/certificates/cert-2',
    );
    // Nothing going: two courses to try, and the program.
    expect(
      within(band).getByRole('link', { name: 'Metabolic Masterclass Free first lesson · $97' }),
    ).toBeVisible();
    expect(within(band).getByRole('link', { name: /^Live coaching/ })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );
    expect(screen.getByRole('heading', { name: 'Your courses' })).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Completed 1' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Pick your next course');

    await user.click(within(band).getByRole('button', { name: 'Rate the course' }));
    const dialog = screen.getByRole('dialog', { name: 'Rate Complete Metabolic Reset Course' });
    await user.click(within(dialog).getByRole('button', { name: 'Send review' }));
    expect(dialog).toHaveTextContent('Pick from 1 to 5 stars.');
    expect(dialog).toHaveTextContent('Write at least 10 characters.');

    mockApi.mockRejectedValueOnce(
      new ApiError(409, { title: 'Too early', status: 409, code: 'review_too_early' }),
    );
    await user.click(within(dialog).getByRole('radio', { name: '4 stars' }));
    await user.type(
      within(dialog).getByRole('textbox', { name: 'What did you think?' }),
      'Clear and practical.',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Send review' }));
    expect(
      await within(dialog).findByText('You can rate this course once you finish module 2.'),
    ).toBeVisible();

    mockApi.mockResolvedValueOnce({ id: 'rev-1', status: 'pending' });
    await user.click(within(dialog).getByRole('button', { name: 'Send review' }));
    expect(await screen.findByText('Thanks, your review is with the team')).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/courses/complete-metabolic-reset-course/review', {
      method: 'PUT',
      body: { rating: 4, body: 'Clear and practical.' },
    });
  });

  it('still shows a finished course when the API leaves out whether it was rated', async () => {
    const { rated: _rated, ...justCompleted } = COURSE_COMPLETED.justCompleted!;
    await renderLearn({ ...BASE, '/courses/mine': { ...COURSE_COMPLETED, justCompleted } });

    expect(screen.queryByText("We couldn't load your courses")).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rate the course' })).toBeVisible();
  });

  it('lists what comes next after a finished course when one is going (LV·04)', async () => {
    await renderLearn({
      ...BASE,
      '/courses/mine': {
        ...COURSES_IN_PROGRESS,
        completed: [FINISHED_COURSE],
        counts: { inProgress: 1, completed: 1, notStarted: 0 },
        justCompleted: {
          ...COURSE_COMPLETED.justCompleted,
          upNext: {
            id: 'course-2',
            slug: 'strength-at-home',
            title: 'Strength at Home',
            lessonsLeft: 3,
          },
          rated: true,
        },
      },
    });

    expect(screen.getByRole('heading', { name: 'Nice work, Jane' })).toBeVisible();
    const band = section('You finished Complete Metabolic Reset Course');
    expect(
      within(band).getByRole('link', { name: 'Strength at Home Continue · 3 lessons left' }),
    ).toHaveAttribute('href', '/learn/strength-at-home');
    expect(
      within(band).getByRole('link', { name: 'Share your certificate LinkedIn or a link' }),
    ).toBeVisible();
    expect(within(band).queryByRole('button', { name: 'Rate the course' })).not.toBeInTheDocument();
  });

  it('marks free courses and ones they already have, and rates from the up-next list', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const free = makeCourse({
      id: 'free-1',
      slug: 'start-here',
      title: 'Start Here',
      tier: 'free',
    });
    const owned = makeCourse({
      id: 'own-1',
      slug: 'owned',
      title: 'Owned Course',
      hasAccess: true,
    });
    await renderLearn({
      ...BASE,
      '/courses': { courses: [...CATALOGUE, free, owned] },
      '/courses/mine': {
        ...COURSES_IN_PROGRESS,
        completed: [FINISHED_COURSE],
        counts: { inProgress: 1, completed: 1, notStarted: 0 },
        justCompleted: {
          ...COURSE_COMPLETED.justCompleted,
          upNext: {
            id: 'course-1',
            slug: 'complete-metabolic-reset-course',
            title: 'Reset',
            lessonsLeft: 1,
          },
        },
      },
    });

    expect(tile('Start Here')).toHaveTextContent(/Free.*FreeStart free/);
    expect(tile('Owned Course')).toHaveTextContent('You have this course');
    expect(screen.getByRole('link', { name: 'Start course: Owned Course' })).toHaveAttribute(
      'href',
      '/learn/owned',
    );
    const band = section('You finished Complete Metabolic Reset Course');
    expect(
      within(band).getByRole('link', { name: 'Reset Continue · 1 lesson left' }),
    ).toBeVisible();
    await user.click(
      within(band).getByRole('button', { name: /^Rate Complete Metabolic Reset Course/ }),
    );
    expect(
      screen.getByRole('dialog', { name: 'Rate Complete Metabolic Reset Course' }),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('filters Explore by kind and by search', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderLearn();
    const titles = () =>
      within(section('Explore courses'))
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent);

    await user.click(screen.getByRole('radio', { name: 'Short courses' }));
    expect(titles()).toEqual(['Metabolic Masterclass', 'Strength at Home']);
    await user.click(screen.getByRole('radio', { name: 'Coaching' }));
    expect(titles()).toEqual(['Complete Metabolic Reset Course']);
    await user.click(screen.getByRole('radio', { name: 'All · 3' }));

    await user.type(screen.getByRole('searchbox', { name: 'Search for courses' }), 'strength');
    expect(titles()).toEqual(['Strength at Home']);
    expect(screen.queryByRole('region', { name: /Understand why/ })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Your learning this week' }),
    ).not.toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.getByText('No courses match “strengthzzz”')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(titles()).toHaveLength(3);
  });

  it('leaves coaching out on the Courses chip', async () => {
    await renderLearn(MEMBER, { isCoursesOnly: true });
    expect(
      screen.queryByRole('region', { name: '12-Week Metabolic Reset' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      'Every course starts with a free lesson',
    );
  });

  it('says when no course is published yet', async () => {
    await renderLearn({ ...BASE, '/courses': { courses: [] } });
    expect(screen.getByText('Courses are on their way')).toBeVisible();
  });

  it('starts with a search from another page', async () => {
    await renderLearn(BASE, { initialSearch: 'strength' });
    expect(screen.getByRole('searchbox', { name: 'Search for courses' })).toHaveValue('strength');
    expect(
      within(section('Explore courses'))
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
    expect(await screen.findByRole('region', { name: 'Explore courses' })).toBeVisible();
  });
});
