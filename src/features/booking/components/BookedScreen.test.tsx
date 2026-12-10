import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { clearGuestSession, getGuestSession, setGuestSession } from '@/features/checkout';
import { getOrder } from '@/features/checkout/api';
import { makeOrder } from '@/features/checkout/test-data';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getBooking } from '../api';
import { makeBooking, TEST_BOOKING_ID } from '../test-data';

import { BookedScreen, MAIL_LINKS } from './BookedScreen';

let mockSearch = `booking=${TEST_BOOKING_ID}`;

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn() }));
jest.mock('../api', () => ({ getBooking: jest.fn() }));

const CONFIRMED = makeBooking({
  status: 'confirmed',
  hold: null,
  reference: 'BK-CXAL7X',
  orderId: 'order-1',
  details: { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' },
});

async function renderBooked() {
  renderWithClient(<BookedScreen />);
  await screen.findByRole('heading', { level: 1 });
}

describe('BookedScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = `booking=${TEST_BOOKING_ID}`;
    clearGuestSession();
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getBooking).mockResolvedValue(CONFIRMED);
    jest.mocked(getOrder).mockResolvedValue(makeOrder({ status: 'paid' }));
  });

  it('tells a guest to check their email, with links to open it', async () => {
    await renderBooked();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "You're booked.Check your email.",
    );
    expect(await screen.findByText('Payment received · $149')).toBeInTheDocument();
    expect(screen.getByText('We sent a secure sign-in link to')).toBeInTheDocument();
    expect(screen.getByText('t•••••@example.com')).toBeInTheDocument();
    expect(screen.queryByText('test@example.com')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Gmail/ })).toHaveAttribute(
      'href',
      MAIL_LINKS.gmail,
    );
    expect(screen.getByRole('link', { name: /Open Outlook/ })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'contact us' })).toHaveAttribute('href', '/contact');
  });

  it('clears the guest tokens once the booking has loaded', async () => {
    setGuestSession({ assessmentId: 'asm-1', bookingToken: 'b-token', orderToken: 'o-token' });
    await renderBooked();

    await waitFor(() => expect(getGuestSession()).toEqual({}));
  });

  it('opens the booking summary', async () => {
    const user = userEvent.setup();
    await renderBooked();
    await screen.findByText('Payment received · $149');

    await user.click(screen.getByRole('button', { name: /Booking summary/ }));

    const summary = screen.getByRole('region', { name: /Booking summary/ });
    expect(summary).toHaveTextContent('ConsultationFit Consultation · 30 min');
    expect(summary).toHaveTextContent('WhenMon, Nov 23 · 9:00 AM ET');
    expect(summary).toHaveTextContent('ReferenceBK-CXAL7X');
    expect(summary).toHaveTextContent('Paid$149');
  });

  it('sends a member to their dashboard instead', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    await renderBooked();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("You're booked.");
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent('Check your email');
    expect(screen.getByText("We've emailed your confirmation to")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to my dashboard/ })).toHaveAttribute(
      'href',
      '/home',
    );
    expect(screen.queryByRole('link', { name: /Open Gmail/ })).not.toBeInTheDocument();
  });

  it('shows a skeleton, then says to look for the email when the booking cannot load', async () => {
    jest.mocked(getBooking).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<BookedScreen />);

    expect(screen.getByRole('status', { name: 'Loading your booking' })).toBeInTheDocument();
    expect(await screen.findByText('Your booking is confirmed by email')).toBeInTheDocument();
  });

  it('says the same without a booking in the link', () => {
    mockSearch = '';
    renderWithClient(<BookedScreen />);

    expect(screen.getByText('Your booking is confirmed by email')).toBeInTheDocument();
    expect(getBooking).not.toHaveBeenCalled();
  });
});
