import { act, screen, waitFor } from '@testing-library/react';

import { getOrder, syncOrder } from '@/features/checkout/api';
import { getCoachingMe } from '@/features/enrollment/api';
import { makeOrder } from '@/features/checkout/test-data';
import { ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { getBooking } from '../api';
import { makeBooking, TEST_BOOKING_ID } from '../test-data';

import {
  HAND_OVER_AFTER_MS,
  PaymentProcessingScreen,
  SLOW_AFTER_MS,
} from './PaymentProcessingScreen';

const mockReplace = jest.fn();
let mockSearch = 'order=order-1';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn(), syncOrder: jest.fn() }));
jest.mock('../api', () => ({ getBooking: jest.fn() }));
jest.mock('@/features/enrollment/api', () => ({
  ...jest.requireActual('@/features/enrollment/api'),
  getCoachingMe: jest.fn(),
}));

const PAID = makeOrder({
  status: 'paid',
  pendingPayment: null,
  payments: [{ id: 'pay-1', amount: 14900 }],
});
const step = (name: RegExp) => screen.getByText(name).closest('li');

describe('PaymentProcessingScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers();
    mockSearch = 'order=order-1';
    jest.mocked(getBooking).mockResolvedValue(makeBooking());
  });

  afterEach(() => jest.useRealTimers());

  it('confirms the payment, then the time, then shows the booking (13b → 14)', async () => {
    jest.mocked(syncOrder).mockResolvedValue(makeOrder());
    jest.mocked(getOrder).mockResolvedValue(PAID);
    jest
      .mocked(getBooking)
      .mockResolvedValueOnce(makeBooking())
      .mockResolvedValue(makeBooking({ status: 'confirmed', hold: null }));
    renderWithClient(<PaymentProcessingScreen />);

    expect(screen.getByRole('heading', { name: 'Processing your payment' })).toBeInTheDocument();
    expect(await screen.findByText('Confirming your $149 payment')).toBeInTheDocument();
    expect(step(/Confirming your/)).toHaveAttribute('aria-current', 'step');
    expect(syncOrder).toHaveBeenCalledWith('order-1');

    // Polls every 2 seconds: waitFor moves the fake clock on.
    await waitFor(
      () => expect(mockReplace).toHaveBeenCalledWith(`/book/confirmed?booking=${TEST_BOOKING_ID}`),
      { timeout: 10_000 },
    );
    expect(getOrder).toHaveBeenCalledWith('order-1');
  });

  it('shows the time being reserved once the payment is in', async () => {
    jest.mocked(syncOrder).mockResolvedValue(PAID);
    renderWithClient(<PaymentProcessingScreen />);

    await waitFor(() =>
      expect(step(/Reserving your time/)).toHaveAttribute('aria-current', 'step'),
    );
    expect(screen.getByRole('region', { name: 'Your order' })).toHaveTextContent(
      'Fit Consultation · $149',
    );
  });

  it('keeps checking while the service is still starting', async () => {
    jest.mocked(syncOrder).mockRejectedValueOnce(new ApiError(504, {})).mockResolvedValue(PAID);
    renderWithClient(<PaymentProcessingScreen />);

    expect(await screen.findByText('Confirming your $149 payment')).toBeInTheDocument();
    expect(syncOrder).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("We couldn't find your payment")).not.toBeInTheDocument();
  });

  it("hands a course's first payment to the course's own page straight away (BC·07)", async () => {
    const course = makeOrder({
      total: 4_900,
      lines: [{ name: 'Strength at Home', kind: 'course', refId: 'strength-at-home' }],
    });
    jest.mocked(syncOrder).mockResolvedValue(course);
    renderWithClient(<PaymentProcessingScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/learn/strength-at-home/unlocked?order=order-1'),
    );
    expect(mockReplace).toHaveBeenCalledTimes(1);
  });

  it('hands a declined course payment over too, without counting it twice', async () => {
    jest.mocked(syncOrder).mockResolvedValue(
      makeOrder({
        pendingPayment: null,
        lines: [{ name: 'Strength at Home', kind: 'course', refId: 'strength-at-home' }],
      }),
    );
    renderWithClient(<PaymentProcessingScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/learn/strength-at-home/unlocked?order=order-1'),
    );
    expect(mockReplace).toHaveBeenCalledTimes(1);
  });

  it('goes back to the payment page when the bank declined (50)', async () => {
    jest.mocked(syncOrder).mockResolvedValue(makeOrder({ pendingPayment: null }));
    renderWithClient(<PaymentProcessingScreen />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1&declined=1`,
      ),
    );
  });

  it('says when the payment was never finished', async () => {
    jest
      .mocked(syncOrder)
      .mockResolvedValue(makeOrder({ status: 'cancelled', pendingPayment: null }));
    renderWithClient(<PaymentProcessingScreen />);

    expect(await screen.findByText("This payment wasn't finished")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pick a time again' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
  });

  it('explains a time taken while they paid', async () => {
    jest.mocked(syncOrder).mockResolvedValue(PAID);
    jest.mocked(getBooking).mockResolvedValue(makeBooking({ status: 'conflict', hold: null }));
    renderWithClient(<PaymentProcessingScreen />);

    expect(await screen.findByText('That time was taken while you paid')).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('says when the payment cannot be found', async () => {
    jest.mocked(syncOrder).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<PaymentProcessingScreen />);

    expect(await screen.findByText("We couldn't find your payment")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');
    // Checking has stopped, so nothing says it's still going.
    expect(screen.getByRole('heading', { level: 1, name: 'About your payment' })).toBeVisible();
    expect(screen.queryByText('In progress')).not.toBeInTheDocument();
    expect(screen.getByText('Not confirmed')).toBeInTheDocument();
    expect(screen.queryByText('Processing…')).not.toBeInTheDocument();
    expect(screen.queryByText(/don't close or refresh/)).not.toBeInTheDocument();
    expect(screen.queryByText(/stays held while we confirm/)).not.toBeInTheDocument();

    jest.mocked(syncOrder).mockResolvedValue(PAID);
    act(() => screen.getByRole('button', { name: 'Check again' }).click());
    await waitFor(() =>
      expect(screen.queryByText("We couldn't find your payment")).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Processing your payment' }),
    ).toBeVisible();
  });

  it('stops at the time that was taken', async () => {
    jest.mocked(syncOrder).mockResolvedValue(PAID);
    jest.mocked(getBooking).mockResolvedValue(makeBooking({ status: 'conflict', hold: null }));
    renderWithClient(<PaymentProcessingScreen />);

    await screen.findByText('That time was taken while you paid');
    expect(step(/Reserving your time/)).toHaveTextContent('Not confirmed');
    expect(step(/Confirming your/)).toHaveTextContent('Done');
  });

  it('says when it is taking longer than usual, and keeps checking', async () => {
    jest.mocked(syncOrder).mockResolvedValue(makeOrder());
    jest.mocked(getOrder).mockResolvedValue(makeOrder());
    renderWithClient(<PaymentProcessingScreen />);
    await screen.findByText('Confirming your $149 payment');

    act(() => jest.advanceTimersByTime(SLOW_AFTER_MS));

    expect(await screen.findByText('This is taking longer than usual')).toBeInTheDocument();
    expect(getOrder).toHaveBeenCalledWith('order-1');
  });

  it('hands a paid booking to the confirmation page instead of spinning on', async () => {
    jest.mocked(syncOrder).mockResolvedValue(PAID);
    // The consultation service hasn't confirmed the time yet.
    jest.mocked(getBooking).mockResolvedValue(makeBooking());
    renderWithClient(<PaymentProcessingScreen />);
    await waitFor(() =>
      expect(step(/Reserving your time/)).toHaveAttribute('aria-current', 'step'),
    );
    expect(mockReplace).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(HAND_OVER_AFTER_MS));

    expect(mockReplace).toHaveBeenCalledWith(`/book/confirmed?booking=${TEST_BOOKING_ID}`);
  });

  it("takes a plan's second payment back to its order, once it is in", async () => {
    const first = { id: 'pay-1', amount: 54_900 };
    const open = makeOrder({ status: 'overdue', payments: [first] });
    jest.mocked(syncOrder).mockResolvedValue(open);
    jest.mocked(getOrder).mockResolvedValue({
      ...open,
      status: 'active',
      pendingPayment: null,
      payments: [first, { id: 'pay-2', amount: 54_900 }],
    });
    renderWithClient(<PaymentProcessingScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/orders/order-1'), {
      timeout: 10_000,
    });
  });

  it('shows the order when it pays for neither a consultation nor the program', async () => {
    jest
      .mocked(syncOrder)
      .mockResolvedValue({ ...PAID, lines: [{ name: 'Complete Course', kind: 'video' }] });
    renderWithClient(<PaymentProcessingScreen />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/orders/order-1'));
  });

  describe('the 12-week program', () => {
    const PROGRAM_PAID = makeOrder({
      status: 'paid',
      total: 149_700,
      pendingPayment: null,
      payments: [{ id: 'pay-1', amount: 149_700 }],
      lines: [
        {
          name: '12-Week Metabolic Reset',
          kind: 'program',
          metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
        },
      ],
    });
    const ENROLLED = {
      enrolments: [
        {
          id: 'e1',
          status: 'active',
          state: 'upcoming',
          cohort: { id: 'co1', name: 'January 2027', startsOn: '2027-01-11' },
        },
      ],
      currentEnrolmentId: 'enr-1',
      hold: null,
      onWaitlist: false,
    };

    it('waits for the place, then shows "You\'re in" (S6)', async () => {
      jest.mocked(syncOrder).mockResolvedValue(PROGRAM_PAID);
      jest
        .mocked(getCoachingMe)
        .mockResolvedValueOnce({ ...ENROLLED, enrolments: [] })
        .mockResolvedValue(ENROLLED);
      renderWithClient(<PaymentProcessingScreen />);

      await waitFor(() =>
        expect(step(/Reserving your place in the cohort/)).toHaveAttribute('aria-current', 'step'),
      );
      expect(screen.getByRole('region', { name: 'Your order' })).toHaveTextContent(
        '12-Week Metabolic Reset · $1,497',
      );
      expect(getBooking).not.toHaveBeenCalled();
      await waitFor(
        () => expect(mockReplace).toHaveBeenCalledWith('/enroll/confirmed?order=order-1'),
        {
          timeout: 10_000,
        },
      );
    });

    it('names the first payment of a plan, not the whole price', async () => {
      const part = { amount: 54_900, dueAt: null, status: 'pending', paidAt: null };
      jest.mocked(syncOrder).mockResolvedValue({
        ...PROGRAM_PAID,
        status: 'pending_payment',
        total: 164_700,
        installmentCount: 3,
        payments: [],
        nextInstallment: { number: 1, ...part },
        pendingPayment: { id: 'pay-1', provider: 'stripe', mode: 'embedded' },
      });
      jest.mocked(getOrder).mockReturnValue(new Promise(() => {}));
      renderWithClient(<PaymentProcessingScreen />);

      expect(await screen.findByText('Confirming your $549 payment')).toBeInTheDocument();
    });

    it('goes back to the program payment page when declined', async () => {
      jest
        .mocked(syncOrder)
        .mockResolvedValue({ ...PROGRAM_PAID, status: 'pending_payment', payments: [] });
      renderWithClient(<PaymentProcessingScreen />);

      await waitFor(() =>
        expect(mockReplace).toHaveBeenCalledWith(
          '/enroll/payment?hold=hold-1&plan=1&order=order-1&declined=1',
        ),
      );
    });
  });
});
