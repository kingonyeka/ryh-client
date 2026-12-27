import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  createCheckout,
  getOrder,
  getProducts,
  getQuote,
  payInstallment,
} from '@/features/checkout/api';
import {
  EMBEDDED_PAYMENT,
  NOT_STRIPE_PAYMENT,
  makeOrder,
  TEST_PRODUCTS,
  TEST_QUOTE,
} from '@/features/checkout/test-data';
import { countDecline } from '@/features/checkout/decline-count';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getBooking } from '../api';
import { makeBooking, READY_CHECKOUT, TEST_BOOKING_ID } from '../test-data';

import { PaymentScreen } from './PaymentScreen';

let mockSearch = `booking=${TEST_BOOKING_ID}`;
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({
  getProducts: jest.fn(),
  getQuote: jest.fn(),
  createCheckout: jest.fn(),
  getOrder: jest.fn(),
  payInstallment: jest.fn(),
}));
jest.mock('../api', () => ({ getBooking: jest.fn() }));
jest.mock('@stripe/stripe-js/pure', () => ({ loadStripe: () => Promise.resolve(null) }));
jest.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="stripe">{children}</div>
  ),
  EmbeddedCheckout: () => <p>Stripe card form</p>,
}));

const mockCreate = jest.mocked(createCheckout);
const stripeForm = () => screen.findByText('Stripe card form');

async function renderPayment() {
  renderWithClient(<PaymentScreen />);
  await screen.findByRole('heading', { level: 1 });
  await screen.findByRole('region', { name: 'Your booking' });
}

describe('PaymentScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = `booking=${TEST_BOOKING_ID}`;
    jest.mocked(getBooking).mockResolvedValue(makeBooking({ checkout: READY_CHECKOUT }));
    window.history.replaceState(null, '', '/book/payment');
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getOrder).mockResolvedValue(makeOrder({ pendingPayment: null }));
    jest.mocked(getProducts).mockResolvedValue(TEST_PRODUCTS);
    jest.mocked(getQuote).mockResolvedValue(TEST_QUOTE);
    mockCreate.mockResolvedValue({ order: makeOrder(), payment: EMBEDDED_PAYMENT });
  });

  it('checks what is booked beside the card form, which opens by itself (BK·04)', async () => {
    await renderPayment();

    expect(screen.getByRole('heading', { level: 1, name: 'Check and pay' })).toBeVisible();
    expect(
      screen.getByText('Make sure everything is right. You can still change the type or time.'),
    ).toBeVisible();
    expect(screen.getByText(/^Time held/)).toBeInTheDocument();
    const booking = screen.getByRole('region', { name: 'Your booking' });
    expect(booking).toHaveTextContent('ConsultationFit Consultation');
    expect(booking).toHaveTextContent('Length30 min · video call');
    expect(booking).toHaveTextContent('Date and timeMon, Nov 23 · 9:00 AM ET');
    expect(booking).toHaveTextContent('WithDr. Dieter, Lead Physician');
    expect(await within(booking).findByText('$149.00 USD')).toBeVisible();
    expect(within(booking).getByRole('link', { name: 'Change type' })).toHaveAttribute(
      'href',
      '/book?option=fit',
    );
    expect(within(booking).getByRole('link', { name: 'Change time' })).toHaveAttribute(
      'href',
      `/book/time?type=fit&booking=${TEST_BOOKING_ID}`,
    );
    expect(
      screen.getByText('Your $149 counts toward the 12-week Reset if you join within 90 days.'),
    ).toBeVisible();
    expect(
      screen.getByText('Free to change or cancel up to 24 hours before the call.'),
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Pay securely' })).toBeVisible();
    expect(screen.getByText('Card form by Stripe · stays on this page')).toBeVisible();
    expect(screen.getByText('Processed by Stripe · encrypted end to end')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to your details' })).toHaveAttribute(
      'href',
      `/book/details?booking=${TEST_BOOKING_ID}`,
    );
    expect(getQuote).toHaveBeenCalledWith({ productId: 'id-fit-consultation', country: 'US' });

    expect(await stripeForm()).toBeInTheDocument();
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate).toHaveBeenCalledWith(
      {
        country: 'US',
        items: [{ productId: 'id-fit-consultation', metadata: READY_CHECKOUT.metadata }],
        guest: READY_CHECKOUT.guest,
      },
      expect.any(String),
    );
  });

  it('keeps the profile flow in the change links', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&from=profile`;
    await renderPayment();

    expect(screen.getByRole('link', { name: 'Change type' })).toHaveAttribute(
      'href',
      '/book?option=fit&from=profile',
    );
  });

  it('refuses to open anything but Stripe, and says so', async () => {
    mockCreate.mockResolvedValue({ order: makeOrder(), payment: NOT_STRIPE_PAYMENT });
    await renderPayment();

    expect(await screen.findByText(/We couldn't open the card form/)).toBeVisible();
    expect(screen.queryByText('Stripe card form')).not.toBeInTheDocument();
  });

  it("keeps Stripe's form when the hold ends, and says paying still works", async () => {
    jest.mocked(getBooking).mockResolvedValue(
      makeBooking({
        checkout: READY_CHECKOUT,
        hold: { expiresAt: new Date(Date.now() + 1500).toISOString() },
      }),
    );
    await renderPayment();
    await stripeForm();

    expect(
      await screen.findByText("We're no longer holding this time", {}, { timeout: 4000 }),
    ).toBeVisible();
    expect(screen.getByText('Stripe card form')).toBeInTheDocument();
    expect(screen.queryByText(/You weren't charged/)).not.toBeInTheDocument();
  });

  it('quotes a guest in dollars wherever the booking was made, paid through Stripe', async () => {
    jest
      .mocked(getBooking)
      .mockResolvedValue(makeBooking({ checkout: READY_CHECKOUT, timeZone: 'Africa/Lagos' }));
    await renderPayment();

    expect(getQuote).toHaveBeenCalledWith({ productId: 'id-fit-consultation', country: 'US' });
    expect(await stripeForm()).toBeInTheDocument();
  });

  it("quotes a member by their address, wherever the booking's time zone is", async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue({
      ...TEST_ACCOUNT,
      address: {
        line1: '1 Test Street',
        line2: null,
        city: 'Lagos',
        region: 'Lagos',
        postalCode: '100001',
        country: 'NG',
      },
    });
    await renderPayment();

    await waitFor(() =>
      expect(getQuote).toHaveBeenCalledWith({ productId: 'id-fit-consultation', country: 'NG' }),
    );
  });

  it('keeps the new order in the address, so a refresh carries on with it', async () => {
    await renderPayment();

    await waitFor(() => expect(window.location.search).toBe('?order=order-1'));
  });

  it('carries on with an unfinished order at its own price, instead of making another', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&order=order-1`;
    jest.mocked(getOrder).mockResolvedValue(
      makeOrder({
        total: 4_900,
        creditApplied: 10_000,
        lines: [{ name: 'Fit Consultation', kind: 'consultation', unitAmount: 14_900 }],
      }),
    );
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    await renderPayment();

    expect(screen.getByRole('heading', { name: 'Check and pay' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Your booking' })).toHaveTextContent('$49.00 USD');
    expect(await stripeForm()).toBeInTheDocument();
    expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String));
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('goes to the confirmation when the order is already paid', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&order=order-1`;
    jest.mocked(getOrder).mockResolvedValue(makeOrder({ status: 'paid', pendingPayment: null }));
    renderWithClient(<PaymentScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/checkout/complete?order=order-1'),
    );
    expect(screen.queryByText('Stripe card form')).not.toBeInTheDocument();
  });

  it('starts again when the old order was cancelled', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&order=order-1&declined=1`;
    jest
      .mocked(getOrder)
      .mockResolvedValue(makeOrder({ status: 'cancelled', pendingPayment: null }));
    mockCreate.mockResolvedValue({
      order: makeOrder({ id: 'order-2' }),
      payment: EMBEDDED_PAYMENT,
    });
    await renderPayment();

    expect(screen.getByRole('heading', { name: 'Check and pay' })).toBeInTheDocument();
    await stripeForm();
    expect(mockCreate).toHaveBeenCalled();
    expect(payInstallment).not.toHaveBeenCalled();
  });

  it('says why a payment did not start, and retries with the same key', async () => {
    const user = userEvent.setup();
    mockCreate.mockRejectedValueOnce(new ApiError(502, { code: 'payment_provider_unavailable' }));
    await renderPayment();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "The payment provider didn't answer. Please try again.",
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await stripeForm()).toBeInTheDocument();
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(mockCreate.mock.calls[1]?.[1]).toBe(mockCreate.mock.calls[0]?.[1]);
  });

  it('stops payment once the hold has ended', async () => {
    jest
      .mocked(getBooking)
      .mockResolvedValue(makeBooking({ checkout: READY_CHECKOUT, status: 'expired', hold: null }));
    await renderPayment();

    expect(screen.getByText('Hold ended')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pick a time again' })).toHaveAttribute(
      'href',
      `/book/time?type=fit&booking=${TEST_BOOKING_ID}`,
    );
    expect(
      screen.getByText('The card form opens here once your time is held and your details are in.'),
    ).toBeVisible();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('asks for the details first when they are missing', async () => {
    jest.mocked(getBooking).mockResolvedValue(makeBooking());
    renderWithClient(<PaymentScreen />);

    expect(await screen.findByRole('link', { name: 'Add your details' })).toHaveAttribute(
      'href',
      `/book/details?booking=${TEST_BOOKING_ID}`,
    );
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('retries a declined card on the same order', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&order=order-1&declined=1&from=profile`;
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    await renderPayment();

    expect(screen.getByRole('heading', { name: 'Payment declined' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('You were not charged');
    expect(screen.queryByText(/counts toward/)).not.toBeInTheDocument();

    expect(await stripeForm()).toBeInTheDocument();
    expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String));
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('offers another time and the care team, and after 3 declines suggests the bank', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&order=order-1&declined=1`;
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    countDecline('order-1');
    countDecline('order-1');
    await renderPayment();

    const notice = screen.getByRole('alert');
    expect(within(notice).getByRole('link', { name: 'Choose another time' })).toHaveAttribute(
      'href',
      expect.stringContaining('/book/time?'),
    );
    expect(within(notice).getByRole('link', { name: 'Contact us' })).toHaveAttribute(
      'href',
      '/contact',
    );
    expect(notice).not.toHaveTextContent(/declined \d times/);

    act(() => countDecline('order-1'));
    expect(notice).toHaveTextContent("It's been declined 3 times. Your bank can tell you why");
    expect(within(notice).getByRole('link', { name: 'Contact our care team' })).toBeVisible();
    sessionStorage.clear();
  });

  it('lets people try again when the price fails to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getQuote).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<PaymentScreen />);

    expect(await screen.findByText("We couldn't load the price")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await stripeForm()).toBeInTheDocument();
  });

  it('offers to try again when the products fail to load, instead of loading forever', async () => {
    const user = userEvent.setup();
    jest.mocked(getProducts).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<PaymentScreen />);

    expect(await screen.findByText("We couldn't load the price")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await stripeForm()).toBeInTheDocument();
  });

  it('says when the consultation has no product to pay for online', async () => {
    jest.mocked(getProducts).mockResolvedValue([]);
    renderWithClient(<PaymentScreen />);

    expect(await screen.findByText("This can't be paid for online right now")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contact us' })).toHaveAttribute('href', '/contact');
  });

  it('loads, fails and retries the booking', async () => {
    const user = userEvent.setup();
    jest.mocked(getBooking).mockRejectedValueOnce(new ApiError(500, {}));
    renderWithClient(<PaymentScreen />);

    expect(screen.getByRole('status', { name: 'Loading your payment' })).toBeInTheDocument();
    expect(await screen.findByText("We couldn't load your booking")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Check and pay' })).toBeInTheDocument();
  });

  describe("a booking that isn't there, or isn't theirs", () => {
    const NOT_FOUND = new ApiError(404, { code: 'booking_not_found' });

    it('offers to log in and come back, or pick a new time', async () => {
      jest.mocked(getBooking).mockRejectedValue(NOT_FOUND);
      renderWithClient(<PaymentScreen />);

      expect(await screen.findByText("We couldn't find this booking")).toBeInTheDocument();
      expect(await screen.findByRole('link', { name: 'log in' })).toHaveAttribute(
        'href',
        `/login?next=${encodeURIComponent(`/book/payment?booking=${TEST_BOOKING_ID}`)}`,
      );
      expect(screen.getByRole('link', { name: 'pick a new time' })).toHaveAttribute(
        'href',
        '/book/time',
      );
      expect(screen.queryByText(/check your connection/)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    });

    it("doesn't tell a signed-in member to log in", async () => {
      jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
      jest.mocked(getBooking).mockRejectedValue(NOT_FOUND);
      renderWithClient(<PaymentScreen />);

      expect(
        await screen.findByText('It may have been made with a different account.'),
      ).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'log in' })).not.toBeInTheDocument();
    });
  });

  it('sends people without a booking to pick a time', () => {
    mockSearch = '';
    renderWithClient(<PaymentScreen />);

    expect(screen.getByRole('link', { name: 'Pick a time' })).toHaveAttribute('href', '/book/time');
  });
});
