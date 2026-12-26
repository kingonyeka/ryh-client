import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { NO_FEED, syncedFeed } from '@/features/calendar-sync/test-data';
import type { Enrolment } from '@/features/enrollment';
import { makeEnrolment, makeMe, makeSession } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  makeAssignments,
  makeAssignmentsNotStarted,
  makeQuizzes,
  makeQuizzesNotStarted,
  makeReplays,
  makeSchedule,
  NO_REPLAYS,
} from '../test-data';
import { CoachingFrame } from './CoachingFrame';
import { CoachingHome } from './CoachingHome';
import { AssignmentsTab } from './tabs/AssignmentsTab';
import { QuizzesTab } from './tabs/QuizzesTab';
import { ReplaysTab } from './tabs/ReplaysTab';
import { ScheduleTab } from './tabs/ScheduleTab';

let mockPathname = '/learn/coaching';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => mockPathname,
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
const PATH = '/coaching/enrolments/enr-1';
/** Tuesday 24 November 2026, noon: week 6's class is at 7 PM New York (midnight UTC). */
const NOW = new Date('2026-11-24T12:00:00.000Z');

type Answers = Record<string, unknown>;

function memberAnswers(enrolment: Enrolment = makeEnrolment()): Answers {
  return {
    '/coaching/me': makeMe({
      hold: null,
      currentEnrolmentId: enrolment.id,
      enrolments: [
        {
          id: enrolment.id,
          status: enrolment.status,
          state: 'running',
          cohort: { id: 'co1', name: enrolment.cohort.name, startsOn: enrolment.cohort.startsOn },
        },
      ],
    }),
    [PATH]: enrolment,
    [`${PATH}/schedule`]: makeSchedule(),
    [`${PATH}/assignments`]: makeAssignments(),
    [`${PATH}/quizzes`]: makeQuizzes(),
    [`${PATH}/replays`]: makeReplays(),
  };
}

/** Before the first class: the welcome call in two days, week 1 in five (MT·13, 15, 17). */
const NOT_STARTED = makeEnrolment({
  progress: { week: 0, of: 12, percent: 0, started: false, startsInDays: 5 },
  thisWeek: null,
  welcomeCall: makeSession({
    id: 'ses-0',
    week: 0,
    title: 'Welcome call',
    startsAt: '2026-11-27T00:00:00.000Z',
  }),
  weeks: makeEnrolment().weeks.map((week) => ({
    ...week,
    week: 1,
    classAt: '2026-12-01T00:00:00.000Z',
    live: 'upcoming',
  })),
});

function answerWith(answers: Answers) {
  mockApi.mockImplementation(async (path) => {
    const answer = answers[path];
    if (answer === undefined) throw new ApiError(404, { title: 'Not found', status: 404 });
    if (answer instanceof ApiError) throw answer;
    return answer;
  });
}

async function renderTab(path: string, page: ReactElement, answers = memberAnswers()) {
  mockPathname = path;
  answerWith(answers);
  renderWithClient(<CoachingFrame>{page}</CoachingFrame>);
  expect(
    await screen.findByRole('heading', { level: 2, name: '12-Week Metabolic Reset' }),
  ).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

describe('Coaching for members', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    mockApi.mockReset();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  afterEach(() => jest.useRealTimers());

  it('shows the program, this week and the cohort on the Overview (MT·02)', async () => {
    const enrolment = makeEnrolment({
      replays: [
        {
          sessionId: 'ses-5',
          week: 5,
          title: 'Sleep, stress & hunger',
          startsAt: '2026-11-18T00:00:00.000Z',
          durationSeconds: 3480,
          thumbnailUrl: 'https://i.vimeocdn.com/video/5.jpg',
        },
      ],
    });
    await renderTab('/learn/coaching', <CoachingHome />, memberAnswers(enrolment));

    const header = screen.getByRole('region', { name: '12-Week Metabolic Reset' });
    expect(header).toHaveTextContent(
      'Fall cohort · Tuesdays 7:00 PM ET · with Dr. Dieter · 12 members',
    );
    expect(header).toHaveTextContent('Week 6 of 1248%');
    const tabs = within(header).getByRole('navigation', { name: 'Coaching' });
    expect(within(tabs).getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(tabs).getByRole('link', { name: 'Quizzes' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes',
    );

    const live = screen.getByRole('region', { name: 'Week 6 · Movement that fits your life' });
    expect(live).toHaveTextContent('Wed 25 Nov · 12:00 AM GMT+0');
    expect(live).toHaveTextContent('60 min · group video call · starts in 12h');
    expect(within(live).getByRole('link', { name: 'Join live class' })).toHaveAttribute(
      'href',
      '/learn/coaching/classes/ses-6',
    );

    const weeks = screen.getByRole('region', { name: 'Week by week' });
    const now = within(weeks).getByRole('listitem', { current: 'step' });
    expect(now).toHaveTextContent('Live · Upcoming');
    expect(now).toHaveTextContent('Assignment · Submitted');

    const cohort = screen.getByRole('region', { name: 'Your cohort' });
    expect(cohort).toHaveTextContent('12 of 15 places');
    expect(cohort).toHaveTextContent('Lead Physician · your coach');
    expect(cohort).toHaveTextContent('You (JT) and 4 classmates.');
    expect(within(cohort).getByText('Jane T. (you)')).toBeInTheDocument();
    expect(within(cohort).getByRole('button', { name: /Open cohort chat/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    expect(screen.getByRole('region', { name: 'Replays' })).toHaveTextContent(
      'Week 5 · Sleep, stress & hunger58 min · 18 Nov',
    );
    expect(
      within(screen.getByRole('region', { name: 'Week 6 resources' })).getByRole('link', {
        name: /Week 6 slides · PDF · 2.1 MB/,
      }),
    ).toHaveAttribute('href', 'https://files.example.com/week-6-slides.pdf');
  });

  it('warns when the place is paused by a missed payment', async () => {
    await renderTab(
      '/learn/coaching',
      <CoachingHome />,
      memberAnswers(makeEnrolment({ status: 'paused' })),
    );

    expect(screen.getByText('Your place is paused')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Pay now' })).toHaveAttribute(
      'href',
      '/profile/payments',
    );
  });

  it('lists every class by month, with what they did (MT·03)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderTab('/learn/coaching/schedule', <ScheduleTab />);

    const list = screen.getByRole('region', { name: '12 live classes' });
    expect(list).toHaveTextContent('Wednesdays · 12:00–1:00 AM');
    const january = within(list).getByRole('region', { name: 'January 2027' });
    expect(within(january).getAllByRole('listitem')).toHaveLength(3);
    expect(within(list).getByRole('region', { name: 'March 2027' })).toBeVisible();

    const [first, , tonight] = within(january).getAllByRole('listitem');
    expect(first).toHaveTextContent('Week 1 · Why weight settles in the middle');
    expect(first).toHaveTextContent('Attended');
    expect(
      within(first as HTMLElement).getByRole('link', { name: 'Watch replay' }),
    ).toHaveAttribute('href', '/learn/coaching/replays/ses-1');
    expect(tonight).toHaveAttribute('aria-current', 'date');
    expect(tonight).toHaveTextContent('Tonight');

    const calendar = screen.getByRole('region', { name: 'Add all 12 classes to your calendar' });
    await user.click(await within(calendar).findByRole('button', { name: 'Sync calendar' }));
    expect(await screen.findByRole('dialog')).toBeVisible();
  });

  it('says the classes are in their calendar once it has synced', async () => {
    // The older program-only link counts too.
    await renderTab('/learn/coaching/schedule', <ScheduleTab />, {
      ...memberAnswers(),
      '/calendar-feed': NO_FEED,
      '/coaching/calendar': syncedFeed(),
    });

    const calendar = await screen.findByRole('region', {
      name: 'Your 12 classes are in your calendar',
    });
    expect(within(calendar).getByRole('button', { name: 'Calendar synced' })).toBeVisible();
    const list = screen.getByRole('region', { name: '12 live classes' });
    expect(within(list).queryByRole('button', { name: 'Sync calendar' })).not.toBeInTheDocument();
  });

  it('shows what is due, waiting, reviewed and to come (MT·12)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderTab('/learn/coaching/assignments', <AssignmentsTab />);

    const due = screen.getByRole('region', { name: 'Due this week' });
    expect(due).toHaveTextContent('Week 3 · Meal timing logAbout 15 minDue Mon 1 Feb');
    expect(within(due).getByRole('link', { name: 'Start assignment' })).toHaveAttribute(
      'href',
      '/learn/coaching/assignments/3',
    );
    expect(screen.getByRole('region', { name: 'Waiting for review' })).toHaveTextContent(
      'Week 2 · Blood sugar check-inSubmitted Sun 24 Jan · Dr. Dieter reviews within 48 hours',
    );
    expect(screen.getByRole('region', { name: 'Reviewed' })).toHaveTextContent(
      'Submitted Sun 17 Jan · reviewed in 31 hours',
    );

    const later = screen.getByRole('region', { name: 'Coming up' });
    expect(within(later).getAllByRole('listitem')).toHaveLength(3);
    await user.click(
      within(later).getByRole('button', { name: '+ 6 more assignments through Week 12' }),
    );
    expect(within(later).getAllByRole('listitem')).toHaveLength(9);

    const progress = screen.getByRole('region', { name: 'Your progress' });
    expect(progress).toHaveTextContent('1 of 12 reviewed8%');
    expect(progress).toHaveTextContent('Submitted on time2 of 2');
    expect(progress).toHaveTextContent('Average review time31 hours');
  });

  it('explains assignments before the first class (MT·13)', async () => {
    await renderTab('/learn/coaching/assignments', <AssignmentsTab />, {
      ...memberAnswers(NOT_STARTED),
      [`${PATH}/assignments`]: makeAssignmentsNotStarted(),
    });

    expect(screen.getByRole('heading', { name: 'No assignments yet' })).toBeVisible();
    expect(screen.getByText(/opens after the Week 1 live class on Tue 1 Dec/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'View schedule' })).toHaveAttribute(
      'href',
      '/learn/coaching/schedule',
    );
    const soon = screen.getByRole('region', { name: 'Your cohort starts in 5 days' });
    expect(soon).toHaveTextContent('Welcome callFri 27 Nov · 12:00 AM GMT+0');
    expect(soon).toHaveTextContent('Week 1 live classTue 1 Dec · 12:00 AM GMT+0');
    expect(soon).toHaveTextContent('First assignment due');
    expect(await within(soon).findByRole('button', { name: 'Sync calendar' })).toBeVisible();
  });

  it('shows open, taken and coming quizzes with the scores (MT·14)', async () => {
    await renderTab('/learn/coaching/quizzes', <QuizzesTab />);

    const open = screen.getByRole('region', { name: 'Open now' });
    expect(open).toHaveTextContent('5 questions · about 4 minutes · closes');
    expect(within(open).getByRole('link', { name: 'Start quiz' })).toHaveAttribute(
      'href',
      '/learn/coaching/quizzes/3',
    );
    const taken = screen.getByRole('region', { name: 'Completed' });
    const [second, first] = within(taken).getAllByRole('listitem');
    expect(second).toHaveTextContent('3 of 5 correctNot passed · 60%Retake quiz');
    expect(first).toHaveTextContent('4 of 5 correct (2 tries)Passed · 90%Review answers');
    expect(
      within(first as HTMLElement).getByRole('link', { name: 'Review answers' }),
    ).toHaveAttribute('href', '/learn/coaching/quizzes/1?attempt=att-1');
    expect(
      within(second as HTMLElement).getByRole('link', { name: 'Retake quiz' }),
    ).toHaveAttribute('href', '/learn/coaching/quizzes/2');

    const scores = screen.getByRole('region', { name: 'Your quiz scores' });
    expect(scores).toHaveTextContent('1 of 12 passed75% avg');
    expect(scores).toHaveTextContent('Best score90% · Week 1');
    expect(scores).toHaveTextContent('Retakes used1');
  });

  it('shows time limits and attempts left, and no retake once they are used', async () => {
    const list = makeQuizzes();
    const limited = {
      ...list,
      quizzes: list.quizzes.map((item) => {
        if (item.week === 2) return { ...item, maxAttempts: 2, attemptsLeft: 0 };
        if (item.week === 3)
          return { ...item, maxAttempts: 2, attemptsLeft: 1, timeLimitMinutes: 10 };
        return item;
      }),
    };
    await renderTab('/learn/coaching/quizzes', <QuizzesTab />, {
      ...memberAnswers(),
      [`${PATH}/quizzes`]: limited,
    });

    expect(screen.getByText(/limited retakes$/)).toBeVisible();
    const open = screen.getByRole('region', { name: 'Open now' });
    expect(open).toHaveTextContent('5 questions · 10-minute limit · last attempt · closes');
    const taken = screen.getByRole('region', { name: 'Completed' });
    const [second] = within(taken).getAllByRole('listitem');
    expect(
      within(second as HTMLElement).getByRole('link', { name: 'Review answers' }),
    ).toHaveAttribute('href', '/learn/coaching/quizzes/2?attempt=att-2');
  });

  it('explains quizzes before the first class (MT·15)', async () => {
    await renderTab('/learn/coaching/quizzes', <QuizzesTab />, {
      ...memberAnswers(NOT_STARTED),
      [`${PATH}/quizzes`]: makeQuizzesNotStarted(),
    });

    expect(screen.getByRole('heading', { name: 'No quizzes yet' })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Your cohort starts in 5 days' })).toHaveTextContent(
      'First quiz opens',
    );
  });

  it("shows tonight's class and the replays to watch (MT·16)", async () => {
    await renderTab('/learn/coaching/replays', <ReplaysTab />);

    expect(screen.getByRole('region', { name: 'Next class' })).toHaveTextContent(
      'Live tonight at 12:00 AM GMT+0 · replay ready by about 3:00 AM GMT+0',
    );
    const january = screen.getByRole('region', { name: 'January 2027' });
    const [second, first] = within(january).getAllByRole('listitem');
    expect(second).toHaveTextContent('58 min · Wed 20 Jan · slides and transcript included');
    expect(second).toHaveTextContent('WatchedWatch again');
    expect(first).toHaveTextContent('transcript included');
    expect(first).toHaveTextContent('Watched 40 of 58 minResume');

    const side = screen.getByRole('region', { name: 'Questions after watching?' });
    expect(side).toHaveTextContent('Replays watched1 of 2');
    expect(side).toHaveTextContent('Total watch time1 h 38 min');
  });

  it('explains replays before the first class (MT·17)', async () => {
    await renderTab('/learn/coaching/replays', <ReplaysTab />, {
      ...memberAnswers(NOT_STARTED),
      [`${PATH}/replays`]: NO_REPLAYS,
    });

    expect(screen.getByRole('heading', { name: 'No replays yet' })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Your cohort starts in 5 days' })).toHaveTextContent(
      'First replay ready',
    );
  });

  it('offers to try again when a tab fails to load', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const answers = memberAnswers();
    await renderTab('/learn/coaching/schedule', <ScheduleTab />, {
      ...answers,
      [`${PATH}/schedule`]: new ApiError(503, { title: 'Down', status: 503 }),
    });

    expect(screen.getByText("We couldn't load your schedule")).toBeVisible();
    answerWith(answers);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: '12 live classes' })).toBeVisible();
  });
});
