import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, getGuestSession, setGuestSession } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import {
  changeBookingTime,
  getAvailability,
  getBooking,
  getConsultationTypes,
  holdBooking,
  releaseHold,
} from '../api';
import { TEST_AVAILABILITY, TEST_BOOKING_ID, TEST_TYPES, makeBooking } from '../test-data';

import { PickTimeScreen } from './PickTimeScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearch = 'type=fit';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/hooks/useViewerTimeZone', () => ({ useViewerTimeZone: () => 'America/New_York' }));
jest.mock('../api', () => ({
  getConsultationTypes: jest.fn(),
  getAvailability: jest.fn(),
  getBooking: jest.fn(),
  holdBooking: jest.fn(),
  changeBookingTime: jest.fn(),
  releaseHold: jest.fn(),
}));

const mockHold = jest.mocked(holdBooking);
const MON_9 = TEST_AVAILABILITY.days[0]!.slots[0]!.startsAt;
const MON_11 = TEST_AVAILABILITY.days[0]!.slots[2]!.startsAt;

const time = (label: RegExp | string) => screen.getByRole('button', { name: label });

async function renderPicker() {
  renderWithClient(<PickTimeScreen />);
  await screen.findByRole('heading', { name: 'November 23 – 29, 2026' });
}

describe('PickTimeScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = 'type=fit';
    clearGuestSession();
    setGuestSession({ assessmentId: 'asm-1', assessmentToken: 'assessment-token' });
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getConsultationTypes).mockResolvedValue({ types: TEST_TYPES });
    jest.mocked(getAvailability).mockResolvedValue(TEST_AVAILABILITY);
    mockHold.mockResolvedValue({ booking: makeBooking(), guestToken: 'booking-token' });
    jest.mocked(releaseHold).mockResolvedValue(undefined);
  });

  it('shows the week, opens the first day with times, and waits for a pick', async () => {
    renderWithClient(<PickTimeScreen />);

    expect(screen.getByRole('status', { name: 'Loading times' })).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'November 23 – 29, 2026' });
    expect(
      screen.getByText('Fit Consultation · 30 min · video with Dr. Dieter'),
    ).toBeInTheDocument();
    expect(time('Mon 23, 3 open')).toHaveAttribute('aria-pressed', 'true');
    expect(time('Thu 26, closed')).toBeDisabled();
    expect(screen.getByRole('region', { name: 'Monday morning' })).toBeInTheDocument();
    expect(time(/10:00 AM/)).toBeDisabled();
    expect(screen.getByRole('button', { name: /Continue/ })).toBeDisabled();
    expect(getAvailability).toHaveBeenCalledWith('fit', expect.any(String), 'America/New_York');
  });

  it('holds a picked time and lets them continue', async () => {
    const user = userEvent.setup();
    await renderPicker();

    await user.click(time(/^9:00 AM/));

    expect(mockHold).toHaveBeenCalledWith({
      visitType: 'fit',
      startsAt: MON_9,
      timeZone: 'America/New_York',
      assessmentId: 'asm-1',
    });
    expect(await screen.findByText('Mon, Nov 23 · 9:00 AM ET')).toBeInTheDocument();
    expect(screen.getByText(/left$/)).toBeInTheDocument();
    expect(getGuestSession().bookingToken).toBe('booking-token');
    expect(mockReplace).toHaveBeenCalledWith(`?type=fit&booking=${TEST_BOOKING_ID}`, {
      scroll: false,
    });
    expect(time(/9:00 AM/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /Continue/ })).toHaveAttribute(
      'href',
      `/book/details?booking=${TEST_BOOKING_ID}`,
    );
  });

  it('moves the hold when they pick again', async () => {
    const user = userEvent.setup();
    jest.mocked(changeBookingTime).mockResolvedValue(makeBooking({ startsAt: MON_11 }));
    await renderPicker();

    await user.click(time(/^9:00 AM/));
    await screen.findByText(/left$/);
    await user.click(time(/^11:00 AM/));

    expect(changeBookingTime).toHaveBeenCalledWith(TEST_BOOKING_ID, MON_11);
    expect(mockHold).toHaveBeenCalledTimes(1);
  });

  it('holds the next free time when theirs was just taken (49)', async () => {
    const user = userEvent.setup();
    mockHold.mockRejectedValueOnce(
      new ApiError(409, {
        code: 'slot_taken',
        nextAvailable: [
          { startsAt: MON_11, label: '11:00 AM' },
          { startsAt: TEST_AVAILABILITY.days[0]!.slots[3]!.startsAt, label: '1:00 PM' },
        ],
      }),
    );
    mockHold.mockResolvedValueOnce({
      booking: makeBooking({
        startsAt: MON_11,
        local: { date: 'Mon, Nov 23', time: '11:00 AM', zone: 'ET' },
      }),
      guestToken: 'booking-token',
    });
    await renderPicker();

    await user.click(time(/^9:00 AM/));

    expect(await screen.findByRole('alert')).toHaveTextContent('That time was just booked');
    expect(await screen.findByText(/Next available — we're holding it/)).toBeInTheDocument();
    expect(mockHold).toHaveBeenLastCalledWith(expect.objectContaining({ startsAt: MON_11 }));
    expect(screen.getByText('Just booked')).toBeInTheDocument();
    expect(screen.getByText('NEXT')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('That time was just booked')).not.toBeInTheDocument();
  });

  it('explains a time that cannot be booked', async () => {
    const user = userEvent.setup();
    mockHold.mockRejectedValue(new ApiError(400, { code: 'slot_too_soon' }));
    await renderPicker();

    await user.click(time(/^9:00 AM/));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That time is too soon to book. Please pick a later one.',
    );
  });

  it('picks up a held booking from the URL, and says when the hold ran out', async () => {
    mockSearch = `type=fit&booking=${TEST_BOOKING_ID}&from=profile`;
    jest
      .mocked(getBooking)
      .mockResolvedValue(
        makeBooking({ hold: { expiresAt: new Date(Date.now() - 1000).toISOString() } }),
      );
    await renderPicker();

    expect(await screen.findByText('Your hold ended')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue/ })).toBeDisabled();
  });

  it('says when bookings are paused, instead of showing the week', async () => {
    jest.mocked(getAvailability).mockResolvedValue({
      ...TEST_AVAILABILITY,
      acceptingBookings: false,
      nextAvailable: null,
    });
    renderWithClient(<PickTimeScreen />);

    expect(await screen.findByText("We're not taking bookings right now")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contact us' })).toHaveAttribute('href', '/contact');
    expect(screen.queryByRole('heading', { name: /November/ })).not.toBeInTheDocument();
  });

  it('explains a consultation type that has been switched off', async () => {
    const user = userEvent.setup();
    mockHold.mockRejectedValue(new ApiError(400, { code: 'visit_type_unavailable' }));
    await renderPicker();

    await user.click(time(/^9:00 AM/));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "This consultation can't be booked right now.",
    );
  });

  it('lets the time go on Back, and returns to where they came from', async () => {
    const user = userEvent.setup();
    mockSearch = `type=fit&booking=${TEST_BOOKING_ID}&from=profile`;
    jest.mocked(getBooking).mockResolvedValue(makeBooking());
    await renderPicker();
    await screen.findByText(/left$/);

    await user.click(screen.getByRole('button', { name: /Back/ }));

    expect(releaseHold).toHaveBeenCalledWith(TEST_BOOKING_ID);
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/assessment/profile'));
    expect(screen.getByRole('link', { name: /Continue/ })).toHaveAttribute(
      'href',
      `/book/details?booking=${TEST_BOOKING_ID}&from=profile`,
    );
  });

  it('goes back to Choose without a hold', async () => {
    const user = userEvent.setup();
    mockSearch = 'type=strategy';
    await renderPicker();

    await user.click(screen.getByRole('button', { name: /Back/ }));

    expect(releaseHold).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/book?option=strategy');
  });

  it('reloads the times in another zone', async () => {
    const user = userEvent.setup();
    await renderPicker();

    await user.selectOptions(screen.getByLabelText('Time zone'), 'Africa/Lagos');

    await waitFor(() =>
      expect(getAvailability).toHaveBeenLastCalledWith('fit', expect.any(String), 'Africa/Lagos'),
    );
  });

  it('moves between weeks, never before this one', async () => {
    const user = userEvent.setup();
    await renderPicker();

    expect(time('Previous week')).toBeDisabled();
    await user.click(time('Next week'));

    await waitFor(() =>
      expect(getAvailability).toHaveBeenLastCalledWith('fit', '2026-11-30', 'America/New_York'),
    );
  });

  it('offers the next free day when a week is full', async () => {
    const user = userEvent.setup();
    jest.mocked(getAvailability).mockResolvedValue({
      ...TEST_AVAILABILITY,
      nextAvailable: '2026-12-04T14:00:00.000Z',
      days: TEST_AVAILABILITY.days.map((day) => ({ ...day, open: 0 })),
    });
    await renderPicker();

    expect(screen.getByText('No times this week')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next available: Friday' }));

    await waitFor(() =>
      expect(getAvailability).toHaveBeenLastCalledWith('fit', '2026-12-04', 'America/New_York'),
    );
  });

  it('stops at the last week with times, however far ahead staff open bookings', async () => {
    const closed = TEST_AVAILABILITY.days.map((day) => ({ ...day, open: 0, slots: [] }));
    jest.mocked(getAvailability).mockResolvedValue({
      ...TEST_AVAILABILITY,
      // More than 60 days ahead, the limit the page used to assume.
      from: '2027-03-01',
      to: '2027-03-07',
    });
    const { unmount } = renderWithClient(<PickTimeScreen />);
    expect(await screen.findByRole('button', { name: 'Next week' })).toBeEnabled();
    unmount();

    jest
      .mocked(getAvailability)
      .mockResolvedValue({ ...TEST_AVAILABILITY, days: closed, nextAvailable: null });
    await renderPicker();
    expect(time('Next week')).toBeDisabled();
  });

  it('lets people try again when the times fail to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getAvailability).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<PickTimeScreen />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("We couldn't load the times");
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: 'November 23 – 29, 2026' }),
    ).toBeInTheDocument();
  });
});
