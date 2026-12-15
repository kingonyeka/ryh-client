import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getOrder, payInstallment } from '@/features/checkout/api';
import { EMBEDDED_PAYMENT, makeOrder, REDIRECT_PAYMENT } from '@/features/checkout/test-data';
import type { Order } from '@/features/checkout';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { openExternalPage } from '@/lib/navigate';
import { getReceipt } from '@/features/profile/api';
import { TEST_RECEIPT } from '@/features/profile/test-orders';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { OrderScreen } from './OrderScreen';

const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/navigate', () => ({ openExternalPage: jest.fn() }));
jest.mock('@/features/checkout/api', () => ({ getOrder: jest.fn(), payInstallment: jest.fn() }));
jest.mock('@/features/profile/api', () => ({ getReceipt: jest.fn() }));
jest.mock('@stripe/stripe-js/pure', () => ({ loadStripe: jest.fn(() => Promise.resolve(null)) }));
jest.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  EmbeddedCheckout: () => <p>Stripe card form</p>,
}));

const INSTALLMENTS = [
  {
    number: 1,
    amount: 40_000,
    dueAt: '2026-12-01T14:41:00.000Z',
    status: 'paid',
    paidAt: '2026-12-01T14:41:00.000Z',
  },
  {
    number: 2,
    amount: 54_900,
    dueAt: '2026-12-31T14:41:00.000Z',
    status: 'pending',
    paidAt: null,
  },
  {
    number: 3,
    amount: 54_900,
    dueAt: '2027-01-30T14:41:00.000Z',
    status: 'pending',
    paidAt: null,
  },
];

/** A 3-payment plan for the Reset with the first one paid (GET /v1/orders/:id). */
function makePlan(overrides: Partial<Order> = {}) {
  return makeOrder({
    status: 'active',
    total: 149_800,
    amountPaid: 40_000,
    installmentCount: 3,
    lines: [{ name: '12-Week Metabolic Reset', kind: 'program' }],
    installments: INSTALLMENTS,
    nextInstallment: INSTALLMENTS[1],
    pendingPayment: null,
    payments: [
      {
        id: 'pay-1',
        amount: 40_000,
        installmentNumber: 1,
        receiptNumber: 'RYH-2026-000042',
        paidAt: '2026-12-01T14:41:00.000Z',
      },
    ],
    ...overrides,
  });
}

describe('OrderScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getOrder).mockResolvedValue(makePlan());
    jest.mocked(payInstallment).mockResolvedValue(REDIRECT_PAYMENT);
  });

  it('shows each payment of a plan and pays the next one', async () => {
    const user = userEvent.setup();
    renderWithClient(<OrderScreen orderId="order-1" />);

    expect(screen.getByRole('status', { name: 'Loading your order' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 1, name: '12-Week Metabolic Reset' }),
    ).toBeInTheDocument();
    const [first, second, third] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('Payment 1 of 3Paid 1 Dec 2026Paid$400.00');
    expect(second).toHaveTextContent('Payment 2 of 3Due 31 Dec 2026To pay$549.00');
    expect(within(third!).queryByRole('button')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Pay \$549\.00/ }));

    expect(payInstallment).toHaveBeenCalledWith('order-1', 2, expect.any(String));
    await waitFor(() =>
      expect(openExternalPage).toHaveBeenCalledWith(REDIRECT_PAYMENT.checkoutUrl),
    );
  });

  it("opens Stripe's form on the page", async () => {
    const user = userEvent.setup();
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    renderWithClient(<OrderScreen orderId="order-1" />);

    await user.click(await screen.findByRole('button', { name: /^Pay \$549/ }));

    expect(await screen.findByText('Stripe card form')).toBeInTheDocument();
  });

  it('says when a payment is overdue, and why paying did not start', async () => {
    const user = userEvent.setup();
    const overdue = { ...INSTALLMENTS[1]!, status: 'overdue' };
    jest.mocked(getOrder).mockResolvedValue(
      makePlan({
        status: 'overdue',
        installments: [INSTALLMENTS[0]!, overdue, INSTALLMENTS[2]!],
        nextInstallment: overdue,
      }),
    );
    jest
      .mocked(payInstallment)
      .mockRejectedValue(new ApiError(502, { code: 'payment_provider_unavailable' }));
    renderWithClient(<OrderScreen orderId="order-1" />);

    expect(await screen.findByText('A payment is overdue')).toBeInTheDocument();
    expect(screen.getByText('Was due 31 Dec 2026')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Pay \$549/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "The payment provider didn't answer. Please try again.",
    );
  });

  it('says when the bank declined', async () => {
    mockSearch = 'declined=1';
    renderWithClient(<OrderScreen orderId="order-1" />);

    expect(await screen.findByText('Your bank declined this payment')).toBeInTheDocument();
  });

  it('opens a receipt', async () => {
    const user = userEvent.setup();
    jest.mocked(getReceipt).mockResolvedValue(TEST_RECEIPT);
    renderWithClient(<OrderScreen orderId="order-1" />);

    await user.click(await screen.findByRole('button', { name: 'Receipt for payment 1' }));

    expect(
      await screen.findByRole('dialog', { name: 'Receipt · RYH-2026-000042' }),
    ).toBeInTheDocument();
    expect(getReceipt).toHaveBeenCalledWith('order-1', 'pay-1');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['refunded', 'This order was refunded'],
    ['cancelled', 'This order was cancelled'],
  ])('has nothing to pay once it is %s', async (status, message) => {
    const installments = [INSTALLMENTS[0]!, { ...INSTALLMENTS[1]!, status: 'cancelled' }];
    jest
      .mocked(getOrder)
      .mockResolvedValue(makePlan({ status, installments, nextInstallment: null }));
    renderWithClient(<OrderScreen orderId="order-1" />);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Pay/ })).not.toBeInTheDocument();
  });

  it('sends a first payment that never went through back to its checkout', async () => {
    const unpaid = makeOrder({ pendingPayment: null });
    jest.mocked(getOrder).mockResolvedValue(unpaid);
    renderWithClient(<OrderScreen orderId="order-1" />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringMatching(/^\/book\/payment\?booking=.+&order=order-1&declined=1$/),
      ),
    );
  });

  it('brings signed-out people back after they log in', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<OrderScreen orderId="order-1" />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Forders%2Forder-1'),
    );
    expect(getOrder).not.toHaveBeenCalled();
  });

  it("says when the order isn't theirs", async () => {
    jest.mocked(getOrder).mockRejectedValue(new ApiError(404, { code: 'order_not_found' }));
    renderWithClient(<OrderScreen orderId="order-1" />);

    expect(await screen.findByText("We couldn't find this order")).toBeInTheDocument();
  });

  it('offers to try again when it fails to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getOrder).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<OrderScreen orderId="order-1" />);

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: '12-Week Metabolic Reset' }),
    ).toBeInTheDocument();
  });
});
