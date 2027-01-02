import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEST_AVAILABILITY } from '@/features/booking/test-data';
import { syncedFeed } from '@/features/calendar-sync/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import type { MemberBooking } from '../schemas';
import { makeMemberBooking } from '../test-data';
import { CancelAction, RescheduleAction } from './ChangeActions';
import { CancelledScreen } from './CancelledScreen';
import { ConfirmRescheduleScreen } from './ConfirmRescheduleScreen';
import { RescheduledScreen } from './RescheduledScreen';
import { RescheduleScreen } from './RescheduleScreen';

// Rescheduling and cancelling (RS·01–06). The visit is on Tue 24 Nov 2026, 11:00 AM ET, and the
// free times are the booking tests' week of Mon 23 Nov. The clock is stopped on Tue 17 Nov.
const NOW = new Date('2026-11-17T15:00:00Z');
const STARTS_AT = '2026-11-24T16:00:00.000Z';
const NEW_TIME = '2026-11-27T14:00:00.000Z';
const ID = 'bk-1';
const PATH = `/bookings/${ID}`;

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockQuery = '';

jest.mock('next/navigation', () => {
  const router = {
    push: (href: string) => mockPush(href),
    replace: (href: string, options?: object) => mockReplace(href, options),
  };
  return { useRouter: () => router, useSearchParams: () => new URLSearchParams(mockQuery) };
});
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('@/hooks/useViewerTimeZone', () => ({
  useViewerTimeZone: () => 'America/New_York',
}));

const mockApi = jest.mocked(api);

type Answer = unknown | (() => unknown);

/** GETs and POSTs by path; a function runs on each call, so it can throw or change. */
function answerWith(booking: MemberBooking, answers: Record<string, Answer> = {}) {
  const all: Record<string, Answer> = {
    [PATH]: booking,
    '/consultations/availability': TEST_AVAILABILITY,
    '/reports': { reports: [] },
    '/coaching/me': { enrolments: [], currentEnrolmentId: null, hold: null, onWaitlist: false },
    ...answers,
  };
  mockApi.mockImplementation(async (path) => {
    const answer = all[path.split('?')[0] ?? ''];
    if (answer === undefined) throw new ApiError(404, { code: 'not_found' });
    return typeof answer === 'function' ? (answer as () => unknown)() : answer;
  });
}

const refuse =
  (status: number, code: string, extra = {}) =>
  () => {
    throw new ApiError(status, { code, ...extra });
  };
const postsTo = (path: string) =>
  mockApi.mock.calls.filter(([called, options]) => called === path && options?.method === 'POST');

const visit = (overrides: Parameters<typeof makeMemberBooking>[0] = {}) =>
  makeMemberBooking({ startsAt: STARTS_AT, ...overrides });
const cancelled = (overrides: Parameters<typeof makeMemberBooking>[0] = {}) =>
  visit({ status: 'cancelled', visit: null, ...overrides });
const FOLLOW_UP = {
  key: 'follow_up',
  name: 'Follow-up Call',
  shortName: 'Follow-up',
  minutes: 20,
};

const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

beforeEach(() => {
  jest.resetAllMocks();
  jest.useFakeTimers({ now: NOW, advanceTimers: true });
  mockQuery = '';
  jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
});
afterEach(() => jest.useRealTimers());

describe('RescheduleScreen (RS·01)', () => {
  it('shows the week of the visit with its own time marked, and picks another', async () => {
    answerWith(visit());
    renderWithClient(<RescheduleScreen bookingId={ID} />);

    expect(screen.getByRole('status', { name: 'Loading your consultation' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'Pick a new time' })).toBeVisible();
    expect(
      await screen.findByRole('button', { name: 'Tue 24, 3 open, your current day' }),
    ).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith(
      '/consultations/availability?visitType=fit&from=2026-11-23&days=7&timeZone=America%2FNew_York',
      { auth: false },
    );
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    // The rules before they pick, not only as an error afterwards.
    expect(screen.getByText(/You can move this visit until/)).toHaveTextContent(
      /until .+\. Each visit can be moved twice\./,
    );

    await user.click(screen.getByRole('button', { name: 'Fri 27, 3 open' }));
    await user.click(screen.getByRole('button', { name: '9:00 AM' }));

    expect(screen.getByRole('button', { name: /9:00 AM.*selected/ })).toBeVisible();
    expect(screen.getByText('Your current time stays booked until you confirm.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      `/consultations/bk-1/reschedule/confirm?startsAt=${encodeURIComponent(NEW_TIME)}`,
    );
    expect(mockReplace).toHaveBeenLastCalledWith(
      `/consultations/bk-1/reschedule?startsAt=${encodeURIComponent(NEW_TIME)}`,
      { scroll: false },
    );
  });

  it('says the limits staff set, not fixed ones', async () => {
    answerWith(visit({ visit: { cancellation: { freeUntilHours: 48, maxReschedules: 3 } } }));
    renderWithClient(<RescheduleScreen bookingId={ID} />);

    expect(await screen.findByText(/You can move this visit until/)).toHaveTextContent(
      'Each visit can be moved 3 times.',
    );
    expect(
      screen.getByText('Reschedule or cancel for free up to 48 hours before your visit.'),
    ).toBeVisible();
  });

  it('shows other time zones, and keeps the choice for the next steps', async () => {
    mockQuery = `startsAt=${NEW_TIME}`;
    answerWith(visit());
    renderWithClient(<RescheduleScreen bookingId={ID} />);

    await user.selectOptions(
      await screen.findByRole('combobox', { name: 'Time zone' }),
      'Africa/Lagos',
    );

    expect(mockApi).toHaveBeenLastCalledWith(expect.stringContaining('timeZone=Africa%2FLagos'), {
      auth: false,
    });
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      expect.stringContaining('zone=Africa%2FLagos'),
    );
  });

  it('says the time was just booked, with the next one picked (P2·49)', async () => {
    mockQuery = `taken=${NEW_TIME}&startsAt=2026-11-27T16:00:00.000Z`;
    answerWith(visit());
    renderWithClient(<RescheduleScreen bookingId={ID} />);

    expect(await screen.findByText('That time was just booked')).toBeVisible();
    expect(await screen.findByText('Just booked')).toBeVisible();
    expect(screen.getByText('NEXT')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('That time was just booked')).not.toBeInTheDocument();
  });

  it.each([
    ['less than 24 hours before', { changeBy: NOW.toISOString() }, "It's less than 24 hours to go"],
    ['after two moves', { canReschedule: false }, "You've moved this visit twice"],
    [
      'past the limit staff set',
      { changeBy: NOW.toISOString(), cancellation: { freeUntilHours: 48, maxReschedules: 1 } },
      "It's less than 48 hours to go",
    ],
    [
      'after the only move staff allow',
      { canReschedule: false, cancellation: { freeUntilHours: 48, maxReschedules: 1 } },
      "You've moved this visit once",
    ],
    [
      'when staff switched moving off',
      { canReschedule: false, cancellation: { freeUntilHours: 24, maxReschedules: 0 } },
      "This visit can't be moved here",
    ],
    ['once it started', { state: 'waiting' }, "This visit can't be changed any more"],
  ])('explains why it cannot be moved %s', async (_, state, title) => {
    answerWith(visit({ visit: state }));
    renderWithClient(<RescheduleScreen bookingId={ID} />);

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Message the care team' })).toHaveAttribute(
      'href',
      '/messages?new=1&topic=consultation',
    );
    expect(screen.getByRole('link', { name: /Keep my visit|See the visit/ })).toHaveAttribute(
      'href',
      '/consultations/bk-1',
    );
  });

  it('sends signed-out people to log in, and back here from the email', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    answerWith(visit());
    renderWithClient(<RescheduleScreen bookingId={ID} />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringContaining(encodeURIComponent('/consultations/bk-1/reschedule')),
        undefined,
      ),
    );
  });

  it('says when there is no such consultation, or it did not load', async () => {
    answerWith(visit(), { [PATH]: refuse(404, 'booking_not_found') });
    const { unmount } = renderWithClient(<RescheduleScreen bookingId={ID} />);
    expect(await screen.findByText("We couldn't find this consultation")).toBeVisible();
    unmount();

    let isDown = true;
    answerWith(visit(), {
      [PATH]: () => {
        if (isDown) throw new ApiError(500, { code: 'internal' });
        return visit();
      },
    });
    renderWithClient(<RescheduleScreen bookingId={ID} />);
    const retry = await screen.findByRole('button', { name: 'Try again' });
    isDown = false;
    await user.click(retry);
    expect(await screen.findByText('Currently booked')).toBeVisible();
  });
});

describe('ConfirmRescheduleScreen (RS·02)', () => {
  beforeEach(() => {
    mockQuery = `startsAt=${NEW_TIME}`;
  });

  it('moves the visit, then shows the new time', async () => {
    answerWith(visit(), { [`${PATH}/reschedule`]: visit({ startsAt: NEW_TIME }) });
    renderWithClient(<ConfirmRescheduleScreen bookingId={ID} />);

    await user.click(await screen.findByRole('button', { name: 'Confirm new time' }));

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(
        `/consultations/bk-1/rescheduled?was=${encodeURIComponent(STARTS_AT)}`,
      ),
    );
    expect(postsTo(`${PATH}/reschedule`)).toEqual([
      [`${PATH}/reschedule`, { method: 'POST', body: { startsAt: NEW_TIME } }],
    ]);
    // The moved booking is already cached at the new time: this page must not take that as an old
    // link and send them back to the times.
    expect(mockReplace).not.toHaveBeenCalled();
    expect(screen.getByText(/Released when you confirm/)).toBeVisible();
  });

  it('goes back to the times when someone else just booked it', async () => {
    const next = '2026-11-27T16:00:00.000Z';
    answerWith(visit(), {
      [`${PATH}/reschedule`]: refuse(409, 'slot_taken', {
        nextAvailable: [{ startsAt: next, label: '11:00 AM' }],
      }),
    });
    renderWithClient(<ConfirmRescheduleScreen bookingId={ID} />);
    await user.click(await screen.findByRole('button', { name: 'Confirm new time' }));

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        `/consultations/bk-1/reschedule?taken=${encodeURIComponent(NEW_TIME)}&startsAt=${encodeURIComponent(next)}`,
        undefined,
      ),
    );
  });

  it('explains a refusal, and lets them try again after a failure', async () => {
    let code = 'internal';
    answerWith(visit(), {
      [`${PATH}/reschedule`]: () => {
        throw new ApiError(code === 'internal' ? 500 : 409, { code });
      },
    });
    renderWithClient(<ConfirmRescheduleScreen bookingId={ID} />);
    const confirm = await screen.findByRole('button', { name: 'Confirm new time' });
    await user.click(confirm);
    expect(await screen.findByText(/Your current time is still booked/)).toBeVisible();

    code = 'slot_unavailable';
    await user.click(confirm);
    expect(await screen.findByText(/isn't working then any more/)).toBeVisible();

    code = 'reschedule_limit';
    await user.click(confirm);
    expect(
      await screen.findByRole('heading', { level: 1, name: "You've moved this visit twice" }),
    ).toBeVisible();
  });

  it('goes back to pick a time when there is none, or it is the same one', async () => {
    mockQuery = `startsAt=${STARTS_AT}`;
    answerWith(visit());
    renderWithClient(<ConfirmRescheduleScreen bookingId={ID} />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1/reschedule', undefined),
    );
  });
});

describe('RescheduledScreen (RS·03)', () => {
  it('shows the new time, the old one, and where the email went', async () => {
    mockQuery = `was=${STARTS_AT}`;
    answerWith(visit({ startsAt: NEW_TIME }));
    renderWithClient(<RescheduledScreen bookingId={ID} />);

    expect(await screen.findByText(/^See you on Fri 27 Nov, Jane\./)).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: "You're rescheduled" })).toBeVisible();
    expect(screen.getByText(/^Was Tue 24 Nov/)).toBeVisible();
    expect(screen.getByText('t•••@example.com')).toBeVisible();
    const card = screen.getByRole('region', { name: 'Your calendar' });
    expect(card).toHaveTextContent('Add to calendar');
    expect(await within(card).findByRole('button', { name: 'Sync calendar' })).toBeVisible();
  });

  it('says the calendar updates by itself once it has synced', async () => {
    answerWith(visit({ startsAt: NEW_TIME }), { '/calendar-feed': syncedFeed() });
    renderWithClient(<RescheduledScreen bookingId={ID} />);

    const card = await screen.findByRole('region', { name: 'Your calendar' });
    expect(await within(card).findByText('Your calendar updates by itself.')).toBeVisible();
    expect(within(card).queryByRole('button')).not.toBeInTheDocument();
  });

  it('goes to the visit when it is not booked any more', async () => {
    answerWith(cancelled());
    renderWithClient(<RescheduledScreen bookingId={ID} />);
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1', undefined));
  });
});

describe('cancelling (RS·04 and RS·06)', () => {
  async function openDrawer(booking: MemberBooking) {
    renderWithClient(<CancelAction booking={booking} now={NOW} />);
    await user.click(screen.getByRole('button', { name: 'Cancel visit' }));
    return within(screen.getByRole('dialog'));
  }

  it('sends the reason and the note, then shows it cancelled', async () => {
    answerWith(visit(), { [`${PATH}/cancel`]: cancelled() });
    const drawer = await openDrawer(visit());

    expect(drawer.getByRole('heading', { name: 'Cancel your Fit Consultation?' })).toBeVisible();
    expect(drawer.getByText(/^Free to cancel until Mon 23 Nov/)).toBeVisible();
    expect(drawer.getByText(/refunded in full/)).toBeVisible();
    expect(drawer.getByRole('link', { name: 'Pick another time' })).toHaveAttribute(
      'href',
      '/consultations/bk-1/reschedule',
    );

    await user.click(drawer.getByRole('radio', { name: 'Schedule conflict' }));
    await user.type(drawer.getByRole('textbox'), 'I am away');
    await user.click(drawer.getByRole('button', { name: 'Cancel visit' }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/consultations/bk-1/cancelled'));
    expect(postsTo(`${PATH}/cancel`)).toEqual([
      [`${PATH}/cancel`, { method: 'POST', body: { reason: 'Schedule conflict: I am away' } }],
    ]);
  });

  it('needs no reason, and promises no refund for a free follow-up', async () => {
    const followUp = visit({ visitType: FOLLOW_UP, orderId: null });
    answerWith(followUp, { [`${PATH}/cancel`]: cancelled() });
    const drawer = await openDrawer(followUp);

    expect(drawer.getByRole('heading', { name: 'Cancel your follow-up?' })).toBeVisible();
    expect(drawer.queryByText(/refunded/)).not.toBeInTheDocument();
    await user.click(drawer.getByRole('button', { name: 'Cancel visit' }));
    await waitFor(() => expect(postsTo(`${PATH}/cancel`)[0]?.[1]?.body).toEqual({}));
  });

  it('keeps the visit, and says when cancelling failed', async () => {
    answerWith(visit(), { [`${PATH}/cancel`]: refuse(500, 'internal') });
    const drawer = await openDrawer(visit());
    await user.click(drawer.getByRole('button', { name: 'Cancel visit' }));
    expect(await drawer.findByText("We couldn't cancel your visit")).toBeVisible();

    await user.click(drawer.getByRole('button', { name: 'Keep my visit' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('turns into the 24-hour drawer when the API says it is too late', async () => {
    answerWith(visit(), { [`${PATH}/cancel`]: refuse(409, 'too_late_to_change') });
    const drawer = await openDrawer(visit());
    await user.click(drawer.getByRole('button', { name: 'Cancel visit' }));
    expect(
      await drawer.findByRole('heading', { name: "It's less than 24 hours to go" }),
    ).toBeVisible();
  });

  it('counts the hours left inside 24 hours, from Reschedule too', async () => {
    const inHours = (hours: number) =>
      visit({ startsAt: new Date(NOW.getTime() + hours * 3_600_000).toISOString() });
    const { unmount } = renderWithClient(<RescheduleAction booking={inHours(18)} now={NOW} />);
    await user.click(screen.getByRole('button', { name: 'Reschedule' }));
    expect(screen.getByText('In 18 hours')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Keep my visit' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    unmount();

    const drawer = await openDrawer(inHours(0.75));
    expect(drawer.getByText('In 45 minutes')).toBeVisible();
  });

  it('offers neither once the visit started', () => {
    const started = visit({ visit: { state: 'in_progress' } });
    renderWithClient(
      <>
        <RescheduleAction booking={started} now={NOW} />
        <CancelAction booking={started} now={NOW} />
      </>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});

describe('CancelledScreen (RS·05)', () => {
  it('says what it means for someone in the program with a report', async () => {
    answerWith(cancelled(), {
      '/coaching/me': {
        enrolments: [
          {
            id: 'en-1',
            status: 'active',
            state: 'running',
            cohort: { id: 'co1', name: 'November 2026', startsOn: '2026-11-02' },
          },
        ],
        currentEnrolmentId: 'en-1',
        hold: null,
        onWaitlist: false,
      },
      '/reports': {
        reports: [
          {
            id: 'rep-1',
            bookingId: 'bk-past',
            visitName: 'Fit Consultation',
            clinician: 'Dr. Dieter',
            visitDate: '2026-10-30T14:00:00.000Z',
            publishedAt: '2026-10-31T14:00:00.000Z',
            summary: '…',
          },
        ],
      },
    });
    renderWithClient(<CancelledScreen bookingId={ID} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your Fit Consultation is cancelled' }),
    ).toBeVisible();
    const meaning = screen.getByRole('region', { name: 'What this means' });
    expect(await within(meaning).findByText('Your program continues')).toBeVisible();
    expect(within(meaning).getAllByRole('listitem')).toHaveLength(4);
    expect(meaning).toHaveTextContent('Your report from Fri 30 Oct');
    expect(screen.getByRole('link', { name: 'Book a new time' })).toHaveAttribute(
      'href',
      '/book?only=consultations&option=fit',
    );
  });

  it('leaves out what is not true, and sends a follow-up to the care team', async () => {
    answerWith(cancelled({ visitType: FOLLOW_UP, orderId: null }));
    renderWithClient(<CancelledScreen bookingId={ID} />);

    const meaning = await screen.findByRole('region', { name: 'What this means' });
    expect(await within(meaning).findByText('Need another follow-up?')).toBeVisible();
    expect(within(meaning).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByRole('link', { name: 'Book a new time' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');
  });

  it('goes to the visit when it is still booked', async () => {
    answerWith(visit());
    renderWithClient(<CancelledScreen bookingId={ID} />);
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/consultations/bk-1', undefined));
  });
});
