import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  cancelOrder,
  createCheckout,
  getOrder,
  getProducts,
  getQuote,
  payInstallment,
} from '@/features/checkout/api';
import {
  makeOrder,
  EMBEDDED_PAYMENT,
  TEST_PRODUCTS,
  TEST_QUOTE,
} from '@/features/checkout/test-data';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getCoachingMe, getCohorts, releasePlace } from '../api';
import { makeMe, TEST_COHORTS } from '../test-data';
import { ProgramPaymentScreen } from './ProgramPaymentScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearch = 'hold=hold-1&plan=1';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@stripe/stripe-js/pure', () => ({ loadStripe: () => Promise.resolve(null) }));
jest.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="stripe">{children}</div>
  ),
  EmbeddedCheckout: () => <p>Stripe card form</p>,
}));
jest.mock('@/features/checkout/api', () => ({
  cancelOrder: jest.fn(),
  getOrder: jest.fn(),
  getProducts: jest.fn(),
  getQuote: jest.fn(),
  createCheckout: jest.fn(),
  payInstallment: jest.fn(),
}));
jest.mock('../api', () => ({
  getCohorts: jest.fn(),
  getCoachingMe: jest.fn(),
  releasePlace: jest.fn(),
}));

const RESET_QUOTE = {
  ...TEST_QUOTE,
  items: [
    {
      productId: 'id-12-week-reset',
      slug: '12-week-reset',
      name: '12-Week Metabolic Reset',
      unitAmount: 149_700,
    },
  ],
  subtotal: 149_700,
  total: 149_700,
  dueToday: 149_700,
};

async function renderPayment() {
  renderWithClient(<ProgramPaymentScreen />);
  await screen.findByRole('region', { name: 'Your order' });
}

describe('ProgramPaymentScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = 'hold=hold-1&plan=1';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getCoachingMe).mockResolvedValue(makeMe());
    jest.mocked(getCohorts).mockResolvedValue(TEST_COHORTS);
    jest.mocked(getProducts).mockResolvedValue(TEST_PRODUCTS);
    jest.mocked(getQuote).mockResolvedValue(RESET_QUOTE);
    jest.mocked(createCheckout).mockResolvedValue({
      order: makeOrder(),
      payment: EMBEDDED_PAYMENT,
    });
  });

  it('shows the held place and pays for it with the plan', async () => {
    const user = userEvent.setup();
    await renderPayment();

    expect(screen.getByText('12-Week Metabolic Reset · January cohort')).toBeInTheDocument();
    expect(screen.getByText(/^Place held/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Your order' })).toHaveTextContent(
      'Starts Mon, Jan 11 · Tuesdays · 7:00 PM ET · 12 weeks',
    );
    expect(screen.getByText('Full refund up to 7 days before your cohort starts.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: /^Pay \$1,497/ }));

    expect(createCheckout).toHaveBeenCalledWith(
      {
        country: 'US',
        installments: 1,
        items: [
          {
            productId: 'id-12-week-reset',
            metadata: { coachingHoldId: 'hold-1', cohortId: 'co1' },
          },
        ],
      },
      expect.any(String),
    );
    expect(await screen.findByText('Stripe card form')).toBeInTheDocument();
  });

  it('offers to try again when the products fail to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getProducts).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<ProgramPaymentScreen />);

    expect(await screen.findByText("We couldn't load the price")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('region', { name: 'Your order' })).toBeInTheDocument();
  });

  it('says when the program has no product to pay for online', async () => {
    jest.mocked(getProducts).mockResolvedValue([]);
    renderWithClient(<ProgramPaymentScreen />);

    expect(await screen.findByText("This can't be paid for online right now")).toBeInTheDocument();
  });

  it('lets the place go on Back', async () => {
    const user = userEvent.setup();
    jest.mocked(releasePlace).mockResolvedValue(undefined);
    await renderPayment();

    await user.click(screen.getByRole('button', { name: /Back/ }));

    expect(releasePlace).toHaveBeenCalledWith('hold-1');
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/enroll/cohort'));
  });

  it('stops payment once the place is no longer held', async () => {
    jest.mocked(getCoachingMe).mockResolvedValue(makeMe({ hold: null }));
    await renderPayment();

    expect(screen.getByText('Your place is no longer held')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Pay/ })).toBeDisabled();
  });

  it('retries a declined first payment on the same order', async () => {
    const user = userEvent.setup();
    mockSearch = 'hold=hold-1&plan=3&order=order-1&declined=1';
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    await renderPayment();

    expect(screen.getByRole('heading', { name: 'Payment declined' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Retry/ }));

    expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String));
    expect(getQuote).toHaveBeenCalledWith(expect.objectContaining({ installments: 3 }));
  });

  it("keeps the member's credit when they come back to an unfinished payment", async () => {
    const user = userEvent.setup();
    mockSearch = 'hold=hold-1&plan=3&order=order-1';
    const part = { dueAt: null, status: 'pending', paidAt: null };
    const installments = [
      { number: 1, amount: 40_000, ...part },
      { number: 2, amount: 54_900, ...part },
      { number: 3, amount: 54_900, ...part },
    ];
    jest.mocked(getOrder).mockResolvedValue(
      makeOrder({
        total: 149_800,
        creditApplied: 14_900,
        installmentCount: 3,
        installments,
        nextInstallment: installments[0],
      }),
    );
    jest.mocked(payInstallment).mockResolvedValue(EMBEDDED_PAYMENT);
    jest.mocked(cancelOrder).mockResolvedValue(makeOrder({ status: 'cancelled' }));
    jest.mocked(releasePlace).mockResolvedValue(undefined);
    await renderPayment();

    await user.click(screen.getByRole('button', { name: 'Details' }));
    const order = screen.getByRole('region', { name: 'Your order' });
    expect(order).toHaveTextContent('Credit-$149');
    expect(order).toHaveTextContent('Then 2 monthly payments of $549');
    await user.click(screen.getByRole('button', { name: /^Pay \$400/ }));
    expect(payInstallment).toHaveBeenCalledWith('order-1', 1, expect.any(String));
    expect(createCheckout).not.toHaveBeenCalled();

    // Back gives the order up, so its credit counts toward the next one.
    await user.click(screen.getByRole('button', { name: /Back/ }));
    expect(cancelOrder).toHaveBeenCalledWith('order-1');
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/enroll/cohort'));
  });

  it('asks them to hold a place first without a hold in the link', () => {
    mockSearch = '';
    renderWithClient(<ProgramPaymentScreen />);

    expect(screen.getByRole('link', { name: 'Hold a place in the next cohort' })).toHaveAttribute(
      'href',
      '/enroll/cohort',
    );
  });

  it('sends signed-out people to sign up first', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<ProgramPaymentScreen />);

    expect(screen.getByRole('status', { name: 'Loading your payment' })).toBeInTheDocument();
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/signup?next=%2Fenroll%2Fcohort'),
    );
  });
});
