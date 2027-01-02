import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, getCurrentAccount, setAccessToken } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { makeMemberBooking } from '@/features/consultations/test-data';
import { makePlan, makePlanTodo } from '@/features/plan/test-data';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  COURSE_ONLY,
  liveClassAnswers,
  NEW_MEMBER,
  nextVisitAnswers,
  PAUSED_PLACE,
  programCompleteAnswers,
  returningAnswers,
  visitSoonAnswers,
  type HomeAnswers,
} from '../test-data';
import { PortalHome } from './PortalHome';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

// Session restore itself is covered in src/lib/auth/account.test.ts.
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

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);
const mockApi = jest.mocked(api);

/** Monday, mid-morning in whatever zone the tests run. */
const NOW = new Date(2026, 10, 23, 9, 0);

function answerWith(answers: HomeAnswers) {
  mockApi.mockImplementation(async (path) => {
    const answer = answers[path] ?? answers[path.split('?')[0] ?? ''];
    if (answer === undefined) throw new ApiError(404, { title: 'Not found', status: 404 });
    return answer;
  });
}

async function renderHome(answers: HomeAnswers, heading: string) {
  answerWith(answers);
  const view = renderWithClient(<PortalHome />);
  expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeVisible();
  return view;
}

describe('PortalHome', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    setAccessToken(null);
    mockPush.mockReset();
    mockReplace.mockReset();
    mockGetCurrentAccount.mockReset();
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    answerWith(NEW_MEMBER);
  });

  afterEach(() => jest.useRealTimers());

  describe('loading and errors', () => {
    it('shows a skeleton, then greets the signed-in person by first name', async () => {
      renderWithClient(<PortalHome />);

      expect(screen.getByRole('status', { name: 'Loading your account' })).toBeInTheDocument();
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(await screen.findByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
      expect(
        screen.queryByRole('status', { name: 'Loading your account' }),
      ).not.toBeInTheDocument();
      expect(screen.getByText('Monday, 23 November')).toBeVisible();
    });

    it('sends signed-out visitors to log in without asking for their data', async () => {
      mockGetCurrentAccount.mockResolvedValue(null);
      mockApi.mockClear();
      renderWithClient(<PortalHome />);

      await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
      expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
      expect(mockApi).not.toHaveBeenCalled();
    });

    it('offers to try again when the account cannot be loaded', async () => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      mockGetCurrentAccount.mockReset();
      mockGetCurrentAccount.mockRejectedValueOnce(new ApiError(500, {}));
      mockGetCurrentAccount.mockResolvedValueOnce(TEST_ACCOUNT);
      renderWithClient(<PortalHome />);

      expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your account");

      await user.click(screen.getByRole('button', { name: 'Try again' }));

      expect(await screen.findByRole('heading', { name: 'Welcome, Jane' })).toBeVisible();
    });

    it('waits for a service that is starting up, without an error', async () => {
      mockGetCurrentAccount.mockRejectedValueOnce(new ApiError(504, {}));
      mockGetCurrentAccount.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await renderHome(NEW_MEMBER, 'Welcome, Jane');

      // Two failures, then the answer (and any refetch the page itself asks for).
      expect(mockGetCurrentAccount.mock.calls.length).toBeGreaterThanOrEqual(3);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('keeps what is loaded, with no error, when loading it again fails', async () => {
      const { queryClient } = await renderHome(nextVisitAnswers(NOW), 'Good morning, Jane');
      mockGetCurrentAccount.mockRejectedValue(new ApiError(504, {}));
      mockApi.mockRejectedValue(new ApiError(504, {}));

      await act(() => queryClient.refetchQueries());

      expect(queryClient.getQueryState(ACCOUNT_QUERY_KEY)?.status).toBe('error');
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: 'Metabolic Reset Fit Consultation' }),
      ).toBeVisible();
    });

    it('never says "nothing booked" when the bookings could not be loaded', async () => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      const { '/bookings': _bookings, ...withoutBookings } = NEW_MEMBER;
      await renderHome(withoutBookings, 'Welcome, Jane');

      expect(screen.getByRole('alert')).toHaveTextContent("Some of your home page didn't load");
      expect(screen.queryByText(/nothing booked/i)).not.toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { name: 'No consultations booked yet' }),
      ).not.toBeInTheDocument();

      answerWith(nextVisitAnswers(NOW));
      await user.click(screen.getByRole('button', { name: 'Try again' }));

      expect(await screen.findByText('Your next consultation')).toBeVisible();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('a new member (D·00)', () => {
    it('starts with the assessment, empty cards and a help bar', async () => {
      await renderHome(NEW_MEMBER, 'Welcome, Jane');

      const hero = screen.getByRole('region', {
        name: 'Start with your free metabolic assessment',
      });
      expect(within(hero).getByText('Free · 2 minutes')).toBeVisible();
      expect(within(hero).getAllByRole('listitem')).toHaveLength(3);

      const consultations = screen.getByRole('region', { name: 'Consultations' });
      expect(consultations).toHaveTextContent('No consultations booked yet');
      expect(consultations).toHaveTextContent('From $149 · 30 or 75 min');

      const courses = screen.getByRole('region', { name: 'Courses' });
      expect(courses).toHaveTextContent("You haven't started a course yet");
      expect(courses).toHaveTextContent('From $97 · first lesson free');

      expect(screen.getByRole('region', { name: 'Help getting started' })).toHaveTextContent(
        "Not sure where to start? Dr. Dieter's team answers questions within a day.",
      );
    });

    it('links every call to action to its flow', async () => {
      await renderHome(NEW_MEMBER, 'Welcome, Jane');

      const assessment = screen.getAllByRole('link', { name: 'Take the free assessment' });
      expect(assessment).toHaveLength(2);
      assessment.forEach((link) => expect(link).toHaveAttribute('href', '/assessment'));
      expect(screen.getByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
        'href',
        '/book?only=consultations',
      );
      expect(screen.getByRole('link', { name: 'Browse courses' })).toHaveAttribute(
        'href',
        '/learn',
      );
    });
  });

  describe('a new member who has taken the assessment', () => {
    const ASSESSED = {
      ...NEW_MEMBER,
      '/assessments/latest': returningAnswers(NOW)['/assessments/latest'],
    };

    it('moves on to booking and their results instead of asking for it again', async () => {
      await renderHome(ASSESSED, 'Good morning, Jane');

      expect(
        screen.queryByRole('link', { name: 'Take the free assessment' }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Consultations' })).toHaveTextContent(
        'No consultations booked yet',
      );
      expect(
        await screen.findByRole('region', { name: 'Courses that match your profile' }),
      ).toBeVisible();
      const records = await screen.findByRole('region', { name: 'Your records' });
      expect(
        within(records).getByRole('link', { name: 'View your assessment profile' }),
      ).toHaveAttribute('href', '/reports/assessment');
    });

    it("doesn't ask for it when it couldn't be checked", async () => {
      mockApi.mockImplementation(async (path) => {
        const answer = NEW_MEMBER[path] ?? NEW_MEMBER[path.split('?')[0] ?? ''];
        if (answer !== undefined) return answer;
        throw new ApiError(path === '/assessments/latest' ? 500 : 404, {});
      });
      renderWithClient(<PortalHome />);

      expect(await screen.findByText("Some of your home page didn't load")).toBeVisible();
      expect(
        screen.queryByRole('link', { name: 'Take the free assessment' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('a consultation coming up (D·03)', () => {
    it('counts down to it', async () => {
      await renderHome(nextVisitAnswers(NOW), 'Good morning, Jane');

      expect(screen.getByText('Your Fit Consultation is on Thursday.')).toBeVisible();
      const hero = screen.getByRole('region', { name: 'Metabolic Reset Fit Consultation' });
      expect(hero).toHaveTextContent('Video call with Dr. Dieter · 30 min');
      expect(
        within(hero).getByRole('img', {
          name: 'Starts in 3 days, 14 hours and 22 minutes',
        }),
      ).toBeVisible();
      expect(hero).toHaveTextContent('Thu 26 Nov');
      expect(within(hero).getByRole('link', { name: 'Reschedule' })).toHaveAttribute(
        'href',
        expect.stringMatching(/^\/consultations\/.+\/reschedule$/),
      );
    });

    it('recommends the course the profile points to, with the credit they have', async () => {
      await renderHome(nextVisitAnswers(NOW), 'Good morning, Jane');

      const offers = await screen.findByRole('region', { name: 'Courses that match your profile' });
      const match = await within(offers).findByText('Matches your profile');
      expect(match.closest('li')).toHaveTextContent('Complete Course');

      const reset = within(offers)
        .getByRole('heading', { name: '12-Week Metabolic Reset' })
        .closest('li') as HTMLElement;
      expect(reset).toHaveTextContent('12 weeks · Live coaching · Cohort of 15');
      expect(reset).toHaveTextContent('$1,497or 3 × $549');
      expect(reset).toHaveTextContent(
        'Your $149 credit comes off the price if you enroll by 20 Feb',
      );
      expect(within(reset).getByRole('link', { name: /See the program/ })).toHaveAttribute(
        'href',
        '/coaching',
      );
    });

    it('sums up the assessment, purchases and messages', async () => {
      await renderHome(nextVisitAnswers(NOW), 'Good morning, Jane');

      const records = await screen.findByRole('region', { name: 'Your records' });
      expect(records).toHaveTextContent('Moderate pattern · 14 of 32 · Sun 22 Nov');
      expect(records).toHaveTextContent('Fit Consultation · $149 · paid Sun 22 Nov');
      expect(records).toHaveTextContent("Dr. Dieter's team replied about your meal plan");
      expect(records).toHaveTextContent('1 new');
      expect(
        within(records).getByRole('link', { name: 'View your purchases and receipts' }),
      ).toHaveAttribute('href', '/profile/payments');
    });
  });

  it('warns first that the account is being deleted (DA·05)', async () => {
    mockGetCurrentAccount.mockResolvedValue({
      ...TEST_ACCOUNT,
      deletionScheduledFor: '2026-12-20T15:00:00.000Z',
    });
    await renderHome(NEW_MEMBER, 'Welcome, Jane');

    expect(
      screen.getByRole('region', { name: 'Your account will be deleted on 20 Dec 2026' }),
    ).toHaveTextContent('You asked to delete it on 20 Nov.');
    expect(screen.getByRole('button', { name: 'Keep my account' })).toBeVisible();
  });

  it('leads with the waiting room once it is open (D·01)', async () => {
    await renderHome(visitSoonAnswers(NOW), 'Good morning, Jane');

    const hero = screen.getByRole('region', { name: 'Your consultation starts in 8 min' });
    expect(hero).toHaveTextContent('Waiting room is open');
    expect(screen.getByRole('region', { name: 'Today & this week' })).toHaveTextContent(
      '1 of 4 done',
    );
    expect(screen.getByRole('region', { name: '12-Week Metabolic Reset' })).toBeVisible();
    expect(screen.queryByText('Recommended for you')).not.toBeInTheDocument();
  });

  it("adds today's plan to-dos to the program's list, and ticks them (D·01)", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderHome(
      { ...visitSoonAnswers(NOW), '/plan': makePlan([makePlanTodo({ done: false })]) },
      'Good morning, Jane',
    );

    const today = screen.getByRole('region', { name: 'Today & this week' });
    expect(await within(today).findByText('1 of 5 done')).toBeVisible();
    expect(within(today).getByText('Your plan · 7:00 AM')).toBeVisible();
    await user.click(within(today).getByRole('checkbox', { name: /Lights out by 10:30 PM/ }));
    expect(mockApi).toHaveBeenCalledWith('/plan/items/plan-1/done', {
      method: 'POST',
      body: { date: '2026-12-24', done: true },
    });
  });

  it("leads with today's live class (D·01b)", async () => {
    await renderHome(liveClassAnswers(NOW), 'Good morning, Jane');

    const hero = screen.getByRole('region', { name: 'Week 6 · Movement that fits your life' });
    expect(hero).toHaveTextContent('Live class today');
    expect(hero).toHaveTextContent('Starts in 2h 14m');
    expect(hero).toHaveTextContent('You and 4 classmates');
    expect(hero).toHaveTextContent('Join opens at 11:04 AM');
  });

  describe('in the program, nothing booked (D·02)', () => {
    it('shows the course, this week and an invitation to book', async () => {
      await renderHome(COURSE_ONLY, 'Good morning, Jane');

      expect(screen.getByText('Week 6 is open. 3 lessons left this week.')).toBeVisible();
      const course = screen.getByRole('region', { name: '12-Week Metabolic Reset' });
      expect(within(course).getByRole('progressbar')).toHaveAttribute(
        'aria-valuetext',
        'Week 6 of 12, 48%',
      );
      expect(course).toHaveTextContent('Lesson 6.2 · Video · 8 min');
      expect(within(course).getByRole('link', { name: 'Resume' })).toHaveAttribute(
        'href',
        '/learn/complete-metabolic-reset-course/lessons/lesson-62',
      );

      const week = screen.getByRole('region', { name: 'Movement that fits your life' });
      expect(week).toHaveTextContent('1 of 4 done');
      expect(within(week).getAllByRole('listitem')).toHaveLength(5);
      expect(week).toHaveTextContent('Quiz: Week 6 check-inOpens with the weekLocked');

      const band = screen.getByRole('region', {
        name: 'Halfway there. Let a physician tune your next 6 weeks.',
      });
      expect(within(band).getByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
        'href',
        '/book?only=consultations',
      );
      expect(await within(band).findByText('Next available')).toBeInTheDocument();
    });

    it('explains a paused place and hides what is closed', async () => {
      await renderHome(PAUSED_PLACE, 'Good morning, Jane');

      expect(screen.getByText('Your place in the program is on hold')).toBeVisible();
      expect(screen.getByRole('link', { name: 'Go to payments' })).toHaveAttribute(
        'href',
        '/profile/payments',
      );
      expect(
        screen.queryByRole('region', { name: 'Movement that fits your life' }),
      ).not.toBeInTheDocument();
      expect(screen.queryByText(/Halfway there/)).not.toBeInTheDocument();
    });
  });

  describe('program finished (D·04)', () => {
    it('celebrates it and downloads the certificate', async () => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      const blob = new Blob(['pdf']);
      jest.mocked(apiBlob).mockResolvedValue({ blob, filename: undefined });
      await renderHome(programCompleteAnswers(NOW), 'You did it, Jane');

      const finished = screen.getByRole('list', { name: 'What you finished' });
      expect(within(finished).getAllByRole('listitem')).toHaveLength(3);
      expect(finished).toHaveTextContent('46 lessons');
      expect(screen.getByRole('link', { name: 'Book check-in' })).toHaveAttribute(
        'href',
        '/book?only=consultations',
      );

      await user.click(screen.getByRole('button', { name: 'Download certificate' }));

      await waitFor(() => expect(saveFile).toHaveBeenCalledWith(blob, 'RYH-MR-1001.pdf'));
      expect(apiBlob).toHaveBeenCalledWith('/certificates/cert-1/pdf');
    });

    it('says so when the certificate cannot be downloaded', async () => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      jest.mocked(apiBlob).mockRejectedValue(new TypeError('Failed to fetch'));
      await renderHome(programCompleteAnswers(NOW), 'You did it, Jane');

      await user.click(screen.getByRole('button', { name: 'Download certificate' }));

      expect(await screen.findByText("We couldn't download your certificate")).toBeVisible();
    });
  });

  it('asks how the last visit went, and shows the plan on its own (not designed)', async () => {
    const answers = returningAnswers(NOW);
    const past = makeMemberBooking({
      id: 'bk-done',
      startsAt: new Date(NOW.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      canReview: true,
      review: null,
    });
    await renderHome(
      { ...answers, '/bookings': { upcoming: [], past: [past] }, '/plan': makePlan() },
      'Good morning, Jane',
    );

    const rate = screen.getByRole('region', { name: 'How was your visit?' });
    expect(rate).toHaveTextContent('Fit Consultation with Dr. Dieter · Fri 20 Nov');
    expect(within(rate).getByRole('link', { name: 'Rate it 5 stars' })).toHaveAttribute(
      'href',
      '/consultations/bk-done/review?stars=5',
    );
    expect(await screen.findByRole('region', { name: 'Today' })).toHaveTextContent('0 of 1 done');
  });

  it('leaves the question out once the visit is rated', async () => {
    const past = makeMemberBooking({ canReview: true, review: { rating: 4 } });
    await renderHome(
      { ...returningAnswers(NOW), '/bookings': { upcoming: [], past: [past] } },
      'Good morning, Jane',
    );
    expect(screen.queryByRole('region', { name: 'How was your visit?' })).not.toBeInTheDocument();
  });

  it('invites someone with only past consultations to book again', async () => {
    await renderHome(returningAnswers(NOW), 'Good morning, Jane');

    expect(
      screen.getByText("Nothing booked right now. Here's what you can do next."),
    ).toBeVisible();
    expect(screen.getByRole('region', { name: 'Consultations' })).toHaveTextContent(
      'No consultation coming up',
    );
    expect(
      await screen.findByRole('region', { name: 'Courses that match your profile' }),
    ).toBeVisible();
  });
});
