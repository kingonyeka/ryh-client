import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { makeMe, makeProgramAnswer, NO_COHORT_OPEN } from '@/features/enrollment/test-data';
import { makeStatus } from '@/features/platform/test-data';
import { CATALOGUE, COURSE_PRODUCTS } from '@/features/learning/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { CoachingFrame } from './CoachingFrame';
import { CoachingHome } from './CoachingHome';

const mockReplace = jest.fn();
const mockPush = jest.fn();
let mockPathname = '/learn/coaching';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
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
jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));

const mockApi = jest.mocked(api);
type Answers = Record<string, unknown>;

/** Someone who isn't in the program, with a cohort open (CE·01). */
const OUTSIDER: Answers = {
  'GET /coaching/me': makeMe({ hold: null }),
  'GET /coaching/program': makeProgramAnswer(),
  'GET /products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
  'GET /courses': { courses: CATALOGUE },
};

const ON_LIST = {
  onWaitlist: true,
  position: 7,
  joinedAt: '2026-12-01T10:00:00.000Z',
  signupsOpenAt: '2027-03-15T13:00:00.000Z',
  priorityHours: 48,
  cohort: { id: 'co-spring', name: 'April 2027', startsOn: '2027-04-12' },
};

function answerWith(answers: Answers) {
  mockApi.mockImplementation(async (path, options) => {
    const key = `${options?.method ?? 'GET'} ${path.split('?')[0] ?? ''}`;
    if (!(key in answers)) throw new ApiError(404, { title: 'Not found', status: 404 });
    const answer = answers[key];
    if (answer instanceof ApiError) throw answer;
    return answer;
  });
}

async function renderCoaching(answers: Answers) {
  answerWith(answers);
  renderWithClient(
    <CoachingFrame>
      <CoachingHome />
    </CoachingFrame>,
  );
  expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

describe('Coaching before joining', () => {
  beforeEach(() => {
    mockApi.mockReset();
    mockReplace.mockReset();
    mockPush.mockReset();
    mockPathname = '/learn/coaching';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('shows the program and its next cohort, with the price (CE·01)', async () => {
    const user = userEvent.setup();
    await renderCoaching(OUTSIDER);

    const places = screen.getByRole('navigation', { name: 'Learn' });
    expect(within(places).getByRole('link', { name: 'Coaching' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const hero = screen.getByRole('region', {
      name: 'Change your metabolism with a doctor in your corner',
    });
    expect(hero).toHaveTextContent('12-week coaching with Dr. Dieter');
    expect(hero).toHaveTextContent('live classes12people max15course modules included13');
    expect(hero).toHaveTextContent('Next cohort starts Mon 11 Jan 2027 · 4 of 15 places left');
    expect(within(hero).getByRole('link', { name: 'Join the next cohort' })).toHaveAttribute(
      'href',
      '/enroll/check?from=%2Flearn%2Fcoaching',
    );
    expect(within(hero).getByRole('link', { name: 'See a sample week' })).toHaveAttribute(
      'href',
      '/coaching#modules',
    );

    const week = screen.getByRole('region', { name: 'What a week looks like' });
    expect(week).toHaveTextContent('Live class60 min with Dr. Dieter');
    expect(week).toHaveTextContent('Lessons2–3 short videos');
    expect(week).toHaveTextContent('Quiz5 questions');

    const next = screen.getByRole('region', { name: 'Starts Mon 11 Jan 2027' });
    expect(next).toHaveTextContent('4 places left');
    expect(next).toHaveTextContent('Tuesdays · 7:00 PM ET · 12 live sessions');
    expect(next).toHaveTextContent('11 of 15 places taken');
    expect(await within(next).findByText('$1,497')).toBeVisible();
    expect(next).toHaveTextContent('$1,497or 3 × $549 a month');
    expect(next).toHaveTextContent('Save $150 paying in full');
    expect(within(next).getByRole('link', { name: 'Join the January cohort' })).toHaveAttribute(
      'href',
      '/enroll/check?from=%2Flearn%2Fcoaching',
    );
    // The date is set: no other start dates to choose from (user, 2026-12-24).
    expect(screen.queryByText('Other start dates')).not.toBeInTheDocument();
    expect(screen.getByRole('figure')).toHaveTextContent('Grace M. · Cohort 2');

    const weeks = screen.getByRole('region', { name: 'Your 12 weeks' });
    expect(within(weeks).getAllByRole('listitem')).toHaveLength(6);
    expect(within(weeks).getAllByText('Locked')).toHaveLength(6);
    await user.click(within(weeks).getByRole('button', { name: '+ 6 more weeks' }));
    expect(within(weeks).getAllByRole('listitem')).toHaveLength(12);
    expect(weeks).toHaveTextContent('Your plan for life');
  });

  it('offers the waitlist when no cohort is open, and lets them leave it (CE·05, CE·06)', async () => {
    const user = userEvent.setup();
    const answers: Answers = { ...OUTSIDER, 'GET /coaching/program': NO_COHORT_OPEN };
    await renderCoaching(answers);

    expect(
      screen.getByRole('heading', { level: 2, name: 'No coaching cohort is open right now' }),
    ).toBeVisible();
    expect(screen.getByText(/open on Mon 15 Mar 2027\./)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Browse self-paced courses' })).toHaveAttribute(
      'href',
      '/learn?view=courses',
    );

    const wait = screen.getByRole('region', { name: 'While you wait' });
    expect(await within(wait).findByRole('link', { name: /View course/ })).toHaveAttribute(
      'href',
      '/learn/complete-metabolic-reset-course',
    );
    expect(wait).toHaveTextContent('$297');
    expect(wait).toHaveTextContent('Free');
    expect(wait).toHaveTextContent('$149');
    expect(within(wait).getByRole('link', { name: /Book a call/ })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
    expect(wait).toHaveTextContent(
      '5 cohorts so far · members finished 84% of classes on average · rated coaching 4.8 out of 5.',
    );

    // Joining: the API answers with their place.
    answerWith({
      ...answers,
      'POST /coaching/waitlist': ON_LIST,
      'GET /coaching/waitlist': ON_LIST,
      'GET /coaching/me': makeMe({ hold: null, onWaitlist: true }),
    });
    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));

    expect(
      await screen.findByRole('heading', { level: 2, name: 'You’re on the waitlist' }),
    ).toBeVisible();
    expect(screen.getByText(/We'll email test@example.com when sign-ups open/)).toBeVisible();
    expect(screen.getByText('#7 on the list')).toBeVisible();
    expect(screen.getByText('Mon 12 Apr 2027')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add reminder to calendar' }));
    expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), 'coaching-signups-open.ics');
    // A file can't report back, so it only says it was downloaded, and can be again.
    expect(
      screen.getByText('Reminder downloaded. Open the file to add it to your calendar.'),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Download reminder again' }));
    expect(saveFile).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Leave the waitlist' }));
    const dialog = screen.getByRole('dialog', { name: 'Leave the waitlist?' });
    answerWith({ ...answers, 'DELETE /coaching/waitlist': undefined });
    await user.click(within(dialog).getByRole('button', { name: 'Leave the waitlist' }));

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'No coaching cohort is open right now',
      }),
    ).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/coaching/waitlist', { method: 'DELETE' });
  });

  it('says when joining the waitlist fails', async () => {
    const user = userEvent.setup();
    const answers: Answers = { ...OUTSIDER, 'GET /coaching/program': NO_COHORT_OPEN };
    await renderCoaching(answers);
    answerWith({
      ...answers,
      'POST /coaching/waitlist': new ApiError(500, { title: 'Oops', status: 500 }),
    });

    await user.click(screen.getByRole('button', { name: 'Join the waitlist' }));
    expect(await screen.findByText("We couldn't add you to the waitlist")).toBeVisible();
  });

  it('leaves the waitlist out when the admin app switches it off', async () => {
    await renderCoaching({
      ...OUTSIDER,
      'GET /coaching/program': NO_COHORT_OPEN,
      'GET /platform/status': makeStatus({ flags: { 'coaching.waitlist': false } }),
    });

    expect(
      screen.getByRole('heading', { level: 2, name: 'No coaching cohort is open right now' }),
    ).toBeVisible();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Join the waitlist' })).not.toBeInTheDocument(),
    );
    expect(screen.queryByText(/No payment needed to join the waitlist/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse self-paced courses' })).toBeVisible();
  });

  it('sends someone outside the program from a tab to the first page', async () => {
    mockPathname = '/learn/coaching/quizzes';
    answerWith(OUTSIDER);
    renderWithClient(
      <CoachingFrame>
        <p>Quizzes</p>
      </CoachingFrame>,
    );

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/learn/coaching'));
    expect(screen.queryByText('Quizzes')).not.toBeInTheDocument();
  });

  it('sets coaching apart from the courses, with no course search', async () => {
    await renderCoaching(OUTSIDER);

    expect(screen.getByText(/Live group coaching with Dr. Dieter/)).toBeVisible();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute(
      'href',
      '/learn?view=courses',
    );
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('href', '/learn');
  });

  it('offers to try again when coaching fails to load', async () => {
    const user = userEvent.setup();
    answerWith({
      ...OUTSIDER,
      'GET /coaching/me': new ApiError(503, { title: 'Down', status: 503 }),
    });
    renderWithClient(
      <CoachingFrame>
        <CoachingHome />
      </CoachingFrame>,
    );

    expect(await screen.findByText("We couldn't load your coaching")).toBeVisible();
    answerWith(OUTSIDER);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Join the next cohort' })).toBeVisible();
  });

  it('offers to try again when the program fails to load', async () => {
    const user = userEvent.setup();
    answerWith({
      ...OUTSIDER,
      'GET /coaching/program': new ApiError(503, { title: 'Down', status: 503 }),
    });
    renderWithClient(
      <CoachingFrame>
        <CoachingHome />
      </CoachingFrame>,
    );

    expect(await screen.findByText("We couldn't load coaching")).toBeVisible();
    answerWith(OUTSIDER);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Join the next cohort' })).toBeVisible();
  });
});
