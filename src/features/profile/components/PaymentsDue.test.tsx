import { screen, waitFor } from '@testing-library/react';

import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getOrders } from '../api';
import { TEST_ORDERS } from '../test-orders';
import { PaymentsDue } from './PaymentsDue';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(() => new Promise(() => {})),
}));
jest.mock('../api', () => ({ getOrders: jest.fn() }));

const RESET = TEST_ORDERS[0]!;

function renderDue(orders: typeof TEST_ORDERS) {
  jest.mocked(getOrders).mockResolvedValue({ orders, total: orders.length });
  const view = renderWithClient(<PaymentsDue />);
  view.queryClient.setQueryData(ACCOUNT_QUERY_KEY, TEST_ACCOUNT);
  return view;
}

describe('PaymentsDue', () => {
  it("offers to pay a plan's next payment", async () => {
    renderDue([
      {
        ...RESET,
        nextInstallment: {
          number: 2,
          amount: 54_900,
          dueAt: '2026-12-31T14:41:00.000Z',
          status: 'pending',
        },
      },
    ]);

    const section = await screen.findByRole('region', { name: 'Payments due' });
    expect(section).toHaveTextContent('Payment 2 of 3 · Due 31 Dec 2026');
    expect(section).toHaveTextContent('$549.00');
    expect(
      screen.getByRole('link', { name: 'Pay now for 12-Week Metabolic Reset' }),
    ).toHaveAttribute('href', '/orders/order-reset');
  });

  it('marks a late one', async () => {
    renderDue([
      {
        ...RESET,
        status: 'overdue',
        nextInstallment: {
          number: 2,
          amount: 54_900,
          dueAt: '2026-12-31T14:41:00.000Z',
          status: 'overdue',
        },
      },
    ]);

    expect(await screen.findByText('Overdue')).toBeInTheDocument();
    expect(screen.getByText(/Was due 31 Dec 2026/)).toBeInTheDocument();
  });

  it('shows nothing without a plan, even with an order that was never paid', async () => {
    const pending = TEST_ORDERS.at(-1)!;
    renderDue([
      {
        ...pending,
        nextInstallment: { number: 1, amount: 29_700, dueAt: null, status: 'pending' },
      },
    ]);

    await waitFor(() => expect(getOrders).toHaveBeenCalled());
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });
});
