import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeOrder } from '@/features/checkout/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeBooking, TEST_BOOKING_ID } from '../test-data';
import { UnfinishedPaymentBanner, UnfinishedPayments } from './UnfinishedPayments';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const UNPAID = '/orders?status=pending_payment&limit=10';
const PLAN_PAYMENT = makeOrder({
  id: 'order-2',
  status: 'overdue',
  payments: [{ id: 'pay-0', amount: 5000 }],
});

type Route = (body: unknown) => unknown;
let routes: Record<string, Route>;

function answer(overrides: Record<string, Route> = {}) {
  routes = {
    [`GET ${UNPAID}`]: () => ({ orders: [makeOrder(), PLAN_PAYMENT], total: 2 }),
    [`GET /bookings/${TEST_BOOKING_ID}`]: () => makeBooking(),
    'POST /orders/order-1/cancel': () => makeOrder({ status: 'cancelled' }),
    [`DELETE /bookings/${TEST_BOOKING_ID}/hold`]: () => undefined,
    ...overrides,
  };
  mockApi.mockImplementation(async (path, options) => {
    const route = routes[`${options?.method ?? 'GET'} ${path}`];
    if (!route) throw new ApiError(404, { status: 404, code: 'not_found' });
    return route(options?.body);
  });
}

const calls = (method: string, path: string) =>
  mockApi.mock.calls.filter(
    ([url, options]) => (options?.method ?? 'GET') === method && url === path,
  );

describe('unfinished payments', () => {
  beforeEach(() => {
    mockApi.mockReset();
    mockPush.mockReset();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    answer();
  });

  it('lists a first payment left unfinished in Billing, and resumes it', async () => {
    const user = userEvent.setup();
    renderWithClient(<UnfinishedPayments />);

    const card = await screen.findByRole('region', { name: 'Not paid yet' });
    // A plan's later payment belongs to "Payments due", not here.
    expect(within(card).getAllByRole('listitem')).toHaveLength(1);
    expect(card).toHaveTextContent('Metabolic Reset Fit Consultation');
    expect(card).toHaveTextContent('$149');

    await user.click(within(card).getByRole('button', { name: /Resume payment/ }));

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(
        `/book/payment?booking=${TEST_BOOKING_ID}&order=order-1`,
      ),
    );
  });

  it('cancels it at once, letting the time go', async () => {
    const user = userEvent.setup();
    renderWithClient(<UnfinishedPayments />);
    const card = await screen.findByRole('region', { name: 'Not paid yet' });
    routes[`GET ${UNPAID}`] = () => ({ orders: [], total: 0 });

    await user.click(within(card).getByRole('button', { name: /Cancel/ }));

    expect(await screen.findByText('Payment cancelled')).toBeVisible();
    expect(calls('POST', '/orders/order-1/cancel')).toHaveLength(1);
    expect(calls('DELETE', `/bookings/${TEST_BOOKING_ID}/hold`)).toHaveLength(1);
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Not paid yet' })).not.toBeInTheDocument(),
    );
  });

  it('says so when it cannot be opened', async () => {
    const user = userEvent.setup();
    answer({
      [`GET /bookings/${TEST_BOOKING_ID}`]: () => {
        throw new ApiError(503, { status: 503 });
      },
    });
    renderWithClient(<UnfinishedPaymentBanner />);

    const banner = await screen.findByRole('region', { name: 'Unfinished payment' });
    expect(banner).toHaveTextContent(
      'You have an unfinished payment for Metabolic Reset Fit Consultation',
    );
    await user.click(within(banner).getByRole('button', { name: /Resume payment/ }));

    expect(
      await within(banner).findByText("We couldn't open that payment. Please try again."),
    ).toBeVisible();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('shows nothing when every payment is finished', async () => {
    answer({ [`GET ${UNPAID}`]: () => ({ orders: [PLAN_PAYMENT], total: 1 }) });
    renderWithClient(<UnfinishedPaymentBanner />);

    await waitFor(() => expect(calls('GET', UNPAID)).toHaveLength(1));
    expect(screen.queryByRole('region', { name: 'Unfinished payment' })).not.toBeInTheDocument();
  });
});
