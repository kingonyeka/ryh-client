import { screen, waitFor } from '@testing-library/react';

import { clearGuestSession, getGuestSession } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { createCheckout, getProducts, getQuote } from '@/features/checkout/api';
import {
  EMBEDDED_PAYMENT,
  makeOrder,
  TEST_PRODUCTS,
  TEST_QUOTE,
} from '@/features/checkout/test-data';
import { renderWithClient } from '@/test/render';

import { getBooking } from '../api';
import { makeBooking, READY_CHECKOUT, TEST_BOOKING_ID } from '../test-data';
import { StaffBookedPayment } from './StaffBookedPayment';

const mockReplace = jest.fn();
let mockSearch = 'token=guest-booking-token';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
  usePathname: () => `/consultations/${TEST_BOOKING_ID}/pay`,
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/features/checkout/api', () => ({
  getProducts: jest.fn(),
  getQuote: jest.fn(),
  createCheckout: jest.fn(),
  payInstallment: jest.fn(),
}));
jest.mock('../api', () => ({ getBooking: jest.fn() }));
jest.mock('@stripe/stripe-js/pure', () => ({ loadStripe: () => Promise.resolve(null) }));
jest.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  EmbeddedCheckout: () => <p>Stripe card form</p>,
}));

// The care team's booking, held for 24 hours with the patient's details in
// (references/api-reference.md → "Pay for a call the care team booked").
const DAY_MS = 24 * 60 * 60 * 1000;
const STAFF_BOOKED = makeBooking({
  checkout: READY_CHECKOUT,
  hold: { expiresAt: new Date(Date.now() + DAY_MS - 60_000).toISOString() },
});

describe('StaffBookedPayment', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
    mockSearch = 'token=guest-booking-token';
    jest.mocked(getBooking).mockResolvedValue(STAFF_BOOKED);
    jest.mocked(getProducts).mockResolvedValue(TEST_PRODUCTS);
    jest.mocked(getQuote).mockResolvedValue(TEST_QUOTE);
    jest
      .mocked(createCheckout)
      .mockResolvedValue({ order: makeOrder(), payment: EMBEDDED_PAYMENT });
  });

  it("keeps a guest's link token, takes it out of the address bar, then shows the call", async () => {
    renderWithClient(<StaffBookedPayment bookingId={TEST_BOOKING_ID} />);

    expect(
      await screen.findByText(
        'Your care team booked this Fit Consultation with Dr. Dieter for you.',
      ),
    ).toBeInTheDocument();
    expect(getGuestSession().bookingToken).toBe('guest-booking-token');
    expect(mockReplace).toHaveBeenCalledWith(`/consultations/${TEST_BOOKING_ID}/pay`, {
      scroll: false,
    });
    expect(getBooking).toHaveBeenCalledWith(TEST_BOOKING_ID);
    // Held for a day: the countdown shows hours.
    expect(screen.getByText(/^Time held/)).toHaveTextContent(/Time held 23:5\d:\d\d/);
    expect(await screen.findByText('Stripe card form')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Back/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Change/ })).not.toBeInTheDocument();
  });

  it('opens straight away for a member (no token)', async () => {
    mockSearch = '';
    renderWithClient(<StaffBookedPayment bookingId={TEST_BOOKING_ID} />);

    await waitFor(() => expect(getBooking).toHaveBeenCalledWith(TEST_BOOKING_ID));
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('sends people to their care team when the call is not found', async () => {
    mockSearch = '';
    jest.mocked(getBooking).mockRejectedValue(new ApiError(404, { code: 'booking_not_found' }));
    renderWithClient(<StaffBookedPayment bookingId={TEST_BOOKING_ID} />);

    expect(await screen.findByRole('link', { name: 'ask your care team' })).toHaveAttribute(
      'href',
      '/contact',
    );
    expect(await screen.findByRole('link', { name: 'log in' })).toHaveAttribute(
      'href',
      `/login?next=${encodeURIComponent(`/consultations/${TEST_BOOKING_ID}/pay`)}`,
    );
    expect(screen.queryByRole('link', { name: 'pick a new time' })).not.toBeInTheDocument();
  });

  it('says when the payment link has expired', async () => {
    mockSearch = '';
    jest
      .mocked(getBooking)
      .mockResolvedValue(makeBooking({ checkout: READY_CHECKOUT, status: 'expired', hold: null }));
    renderWithClient(<StaffBookedPayment bookingId={TEST_BOOKING_ID} />);

    expect(await screen.findByText('This payment link has expired')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contact your care team' })).toHaveAttribute(
      'href',
      '/contact',
    );
  });
});
