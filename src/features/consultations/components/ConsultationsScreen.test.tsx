import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { consultationAnswers } from '../test-answers';
import { makeMemberBooking } from '../test-data';
import { ConsultationsScreen } from './ConsultationsScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const DAY_MS = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString();

function answerWith(answers: Record<string, unknown>) {
  mockApi.mockImplementation(async (path) => {
    if (!(path in answers)) throw new ApiError(404, { code: 'not_found' });
    return answers[path];
  });
}

describe('ConsultationsScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('shows the next consultation first, then the others, done and cancelled ones', async () => {
    answerWith(consultationAnswers(new Date()));
    renderWithClient(<ConsultationsScreen />);

    expect(screen.getByRole('status', { name: 'Loading your consultations' })).toBeInTheDocument();
    const next = await screen.findByRole('article', {
      name: 'Next: Metabolic Reset Fit Consultation',
    });
    expect(next).toHaveTextContent('In 9 days');
    expect(
      within(next).getByRole('link', { name: 'Details of your next consultation' }),
    ).toHaveAttribute('href', '/consultations/bk-next');
    expect(within(next).getByRole('link', { name: 'Reschedule' })).toHaveAttribute(
      'href',
      '/consultations/bk-next/reschedule',
    );
    expect(within(next).getByRole('button', { name: 'Cancel visit' })).toBeVisible();

    expect(
      screen.getByRole('link', { name: /^Details of Weight & Metabolic Strategy Consultation/ }),
    ).toHaveAttribute('href', '/consultations/bk-later');
    const completed = screen.getByRole('region', { name: 'Completed' });
    expect(completed).toHaveTextContent('Report and recommendations');
    expect(screen.getByRole('region', { name: 'Cancelled' })).toHaveTextContent('30 min');
    expect(screen.getByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
      'href',
      '/book?only=consultations',
    );
  });

  it('says what happened to the past ones', async () => {
    const past = (id: string, state: string) =>
      makeMemberBooking({ id, startsAt: inDays(-3), visit: { state } });
    answerWith({
      '/bookings': {
        upcoming: [],
        past: [
          past('a', 'completed'),
          past('b', 'no_show'),
          past('c', 'missed'),
          past('d', 'scheduled'),
        ],
      },
      '/reports': { reports: [] },
    });
    renderWithClient(<ConsultationsScreen />);

    expect(await screen.findByText('Nothing booked right now.')).toBeInTheDocument();
    const rows = within(screen.getByRole('region', { name: 'Completed' })).getAllByRole('listitem');
    expect(rows.map((row) => row.lastChild?.textContent)).toEqual([
      'Report on its way',
      'You missed this one',
      "The call didn't happen",
      'Just ended',
    ]);
  });

  it('marks a paid time that someone else got, and a call going on now', async () => {
    const now = new Date();
    answerWith({
      '/bookings': {
        upcoming: [
          makeMemberBooking({
            id: 'on-call',
            startsAt: new Date(now.getTime() - 60_000).toISOString(),
            visit: { state: 'in_progress' },
          }),
          makeMemberBooking({ id: 'x', startsAt: inDays(1), status: 'conflict', visit: null }),
        ],
        past: [],
      },
      '/reports': { reports: [] },
    });
    renderWithClient(<ConsultationsScreen />);

    expect(await screen.findByText('Happening now')).toBeInTheDocument();
    expect(screen.getByText('Needs a new time')).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('names today and tomorrow', async () => {
    answerWith({
      '/bookings': { upcoming: [makeMemberBooking({ startsAt: inDays(1) })], past: [] },
      '/reports': { reports: [] },
    });
    renderWithClient(<ConsultationsScreen />);

    expect(await screen.findByText('Tomorrow')).toBeInTheDocument();
  });

  it('invites someone without any to book', async () => {
    answerWith({ '/bookings': { upcoming: [], past: [] }, '/reports': { reports: [] } });
    renderWithClient(<ConsultationsScreen />);

    expect(
      await screen.findByRole('heading', { name: 'No consultations yet' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book your first consultation' })).toHaveAttribute(
      'href',
      '/book?only=consultations',
    );
  });

  it('still lists them when the reports fail, and retries when the bookings do', async () => {
    const user = userEvent.setup();
    answerWith({});
    renderWithClient(<ConsultationsScreen />);

    expect(await screen.findByText("We couldn't load your consultations")).toBeInTheDocument();
    answerWith({
      '/bookings': { upcoming: [makeMemberBooking({ startsAt: inDays(2) })], past: [] },
    });
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('In 2 days')).toBeInTheDocument();
  });

  it('brings signed-out people back after they log in', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<ConsultationsScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Fconsultations'));
    expect(mockApi).not.toHaveBeenCalled();
  });
});
