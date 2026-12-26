import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FEED_LINK, syncedFeed } from '@/features/calendar-sync/test-data';
import { consultationAnswers } from '@/features/consultations/test-answers';
import { makeMemberBooking } from '@/features/consultations/test-data';
import { makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { dayOf, longDay, periodLabel, step } from '../days';
import { CalendarScreen } from './CalendarScreen';

const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, back: jest.fn(), push: jest.fn() }),
  usePathname: () => '/calendar',
  useSearchParams: () => new URLSearchParams(mockSearch),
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
/** Mid-month and late morning wherever the tests run: the class 2 hours later is still today. */
const NOW = new Date(2027, 0, 12, 11, 0);
const TODAY = dayOf(NOW.toISOString());
const NOTHING = {
  '/bookings': { upcoming: [], past: [] },
  '/coaching/me': makeMe({ hold: null }),
};

function answerWith(answers: Record<string, unknown>) {
  mockApi.mockImplementation(async (path) => {
    if (!(path in answers)) throw new ApiError(404, { code: 'not_found' });
    return answers[path];
  });
}

const calendar = () => screen.findByRole('region', { name: 'Calendar' });

describe('CalendarScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    // Only the date is fixed: waitFor and TanStack Query need their timers.
    jest.useFakeTimers({
      now: NOW,
      doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask'],
    });
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    answerWith(consultationAnswers(NOW));
  });

  afterEach(() => jest.useRealTimers());

  it('shows the month, today and what comes next (MT·04)', async () => {
    renderWithClient(<CalendarScreen />);

    expect(screen.getByRole('status', { name: 'Loading your calendar' })).toBeInTheDocument();
    const region = await calendar();
    expect(within(region).getByRole('heading', { name: 'January 2027' })).toBeInTheDocument();
    const cells = within(region).getAllByRole('cell');
    expect(cells).toHaveLength(35);
    const todayCell = cells.find((cell) => cell.getAttribute('aria-current') === 'date');
    expect(todayCell).toHaveTextContent(`${longDay(TODAY)}, today`);
    expect(todayCell).toHaveTextContent('1 PM · W3 live class');
    // The past one shows in the grid's December days at the same time: pick by its address.
    const visits = within(within(region).getByRole('table')).getAllByRole('link', {
      name: '11 AM · Fit Consultation',
    });
    expect(visits.map((link) => link.getAttribute('href'))).toContain('/consultations/bk-next');

    const today = screen.getByRole('region', { name: 'Today' });
    expect(today).toHaveTextContent('Tuesday, 12 January');
    expect(today).toHaveTextContent('Live class · Week 3: Meal timing & cravings');
    expect(today).toHaveTextContent('Join opens at 12:50 PM.');
    expect(within(today).getByRole('link', { name: 'Join live class' })).toHaveAttribute(
      'href',
      '/learn/coaching/classes/ses-3',
    );
    const later = screen.getByRole('region', { name: 'Later this week' });
    expect(within(later).getAllByRole('listitem')).toHaveLength(2);
    expect(later).toHaveTextContent('Fri 15 JanQuiz closes · Week 3 check-in');
  });

  it('keeps the view and the day in the URL', async () => {
    const user = userEvent.setup();
    renderWithClient(<CalendarScreen />);
    const region = await calendar();

    await user.click(within(region).getByRole('button', { name: 'Next month' }));
    expect(mockReplace).toHaveBeenLastCalledWith('/calendar?date=2027-02-01', { scroll: false });
    await user.click(within(region).getByRole('button', { name: 'Previous month' }));
    expect(mockReplace).toHaveBeenLastCalledWith('/calendar?date=2026-12-01', { scroll: false });
    await user.click(within(region).getByRole('radio', { name: 'List' }));
    expect(mockReplace).toHaveBeenLastCalledWith('/calendar?view=list', { scroll: false });
  });

  it('goes back to today', async () => {
    const user = userEvent.setup();
    mockSearch = 'view=week&date=2027-03-02';
    renderWithClient(<CalendarScreen />);

    await user.click(within(await calendar()).getByRole('button', { name: 'Today' }));

    expect(mockReplace).toHaveBeenLastCalledWith('/calendar?view=week', { scroll: false });
  });

  it('shows a week with every title in full', async () => {
    mockSearch = 'view=week';
    renderWithClient(<CalendarScreen />);

    const region = await calendar();
    expect(
      within(region).getByRole('heading', { name: periodLabel('week', TODAY) }),
    ).toBeInTheDocument();
    expect(region).toHaveTextContent('1:00 PM – 2:00 PMLive class · Week 3');
    expect(within(region).getByRole('button', { name: 'Next week' })).toBeInTheDocument();
    expect(step('week', TODAY, 1)).toBe('2027-01-19');
  });

  it('lists a month, or says it is empty', async () => {
    mockSearch = 'view=list';
    const { unmount } = renderWithClient(<CalendarScreen />);
    const region = await calendar();
    expect(within(region).getByRole('region', { name: 'Tuesday, 12 January' })).toHaveTextContent(
      'Live class · Week 3',
    );
    unmount();

    mockSearch = 'view=list&date=2027-08-01';
    renderWithClient(<CalendarScreen />);
    expect(await screen.findByText('Nothing in August 2027.')).toBeInTheDocument();
  });

  it('offers one calendar link for consultations and classes', async () => {
    const user = userEvent.setup();
    answerWith({ ...consultationAnswers(NOW), '/calendar-feed': FEED_LINK });
    renderWithClient(<CalendarScreen />);
    await calendar();

    await user.click(await screen.findByRole('button', { name: 'Sync calendar' }));

    const dialog = screen.getByRole('dialog', { name: 'Sync your calendar' });
    expect(dialog).toHaveTextContent("the 12-week program's classes and deadlines");
    expect(
      await within(dialog).findByRole('link', { name: /Add to Google Calendar/ }),
    ).toHaveAttribute('href', FEED_LINK.googleUrl);
  });

  it('says the calendar is synced once Google reads it', async () => {
    answerWith({ ...consultationAnswers(NOW), '/calendar-feed': syncedFeed() });
    renderWithClient(<CalendarScreen />);

    expect(await screen.findByRole('button', { name: 'Calendar synced' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Sync calendar' })).not.toBeInTheDocument();
  });

  it('says when nothing is booked', async () => {
    answerWith(NOTHING);
    renderWithClient(<CalendarScreen />);

    expect(await screen.findByText('Nothing booked yet')).toBeInTheDocument();
    expect(screen.getByText('Nothing today.')).toBeInTheDocument();
    expect(screen.getByText('Nothing in the next seven days.')).toBeInTheDocument();
  });

  it('names the next date when it is further away, and counts a full day', async () => {
    const at = (hours: number) => new Date(2027, 0, 25, hours).toISOString();
    const upcoming = [9, 11, 14].map((hour) =>
      makeMemberBooking({ id: `bk-${hour}`, startsAt: at(hour) }),
    );
    answerWith({ ...NOTHING, '/bookings': { upcoming, past: [] } });
    renderWithClient(<CalendarScreen />);

    expect(
      await screen.findByText(/Next: Metabolic Reset Fit Consultation, Mon 25 Jan\./),
    ).toBeInTheDocument();
    expect(screen.getByText('+1 more')).toBeInTheDocument();
  });

  it('links to a consultation that is today', async () => {
    const booking = makeMemberBooking({ startsAt: new Date(2027, 0, 12, 15).toISOString() });
    answerWith({ ...NOTHING, '/bookings': { upcoming: [booking], past: [] } });
    renderWithClient(<CalendarScreen />);

    const today = await screen.findByRole('region', { name: 'Today' });
    expect(
      within(today).getByRole('link', { name: 'Details of Metabolic Reset Fit Consultation' }),
    ).toHaveAttribute('href', '/consultations/bk-1');
  });

  it('shows the rest when one part fails, and retries it', async () => {
    const user = userEvent.setup();
    const { '/bookings': bookings, ...rest } = consultationAnswers(NOW);
    answerWith(rest);
    renderWithClient(<CalendarScreen />);

    expect(await screen.findByText("Some of your dates didn't load")).toBeInTheDocument();
    expect(screen.queryByText('Nothing booked yet')).not.toBeInTheDocument();
    expect(await calendar()).toHaveTextContent('W3 live class');

    answerWith({ ...rest, '/bookings': bookings });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() =>
      expect(screen.queryByText("Some of your dates didn't load")).not.toBeInTheDocument(),
    );
  });

  it('sends signed-out people to log in, then back here', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<CalendarScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Fcalendar'));
  });

  it('offers to try again when the account fails to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getCurrentAccount).mockRejectedValueOnce(new ApiError(500, {}));
    renderWithClient(<CalendarScreen />);

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await calendar()).toBeInTheDocument();
  });
});
