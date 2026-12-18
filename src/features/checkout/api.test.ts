import { api } from '@/lib/api-client';

import {
  cancelOrder,
  createCheckout,
  getOrder,
  getProducts,
  getQuote,
  payInstallment,
  syncOrder,
} from './api';
import { clearGuestSession, getGuestSession, setGuestSession } from './guest-tokens';
import { makeOrder, REDIRECT_PAYMENT, TEST_PRODUCTS, TEST_QUOTE } from './test-data';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const REQUEST = {
  country: 'NG',
  items: [{ productId: 'id-fit-consultation', metadata: { bookingId: 'booking-1' } }],
};

describe('checkout api', () => {
  beforeEach(() => {
    mockApi.mockReset();
    clearGuestSession();
  });

  it('lists the products', async () => {
    mockApi.mockResolvedValue({ products: TEST_PRODUCTS });

    await expect(getProducts()).resolves.toEqual(TEST_PRODUCTS);
    expect(mockApi).toHaveBeenCalledWith('/products', { auth: false });
  });

  it('quotes a product for a country', async () => {
    mockApi.mockResolvedValue(TEST_QUOTE);

    await expect(getQuote({ productId: 'id-1', country: 'NG' })).resolves.toEqual(TEST_QUOTE);
    expect(mockApi).toHaveBeenCalledWith('/checkout/quote?productId=id-1&country=NG');
  });

  it('checks out a guest with their details, and keeps the order token', async () => {
    mockApi.mockResolvedValue({
      order: makeOrder(),
      payment: REDIRECT_PAYMENT,
      guestToken: 'order-token',
    });
    const guest = { fullName: 'Jane Test', email: 'test@example.com', phone: '+15550142290' };

    const result = await createCheckout({ ...REQUEST, guest }, 'key-1');

    expect(result.payment).toEqual(REDIRECT_PAYMENT);
    expect(mockApi).toHaveBeenCalledWith('/checkout', {
      method: 'POST',
      body: { ...REQUEST, guest },
      idempotencyKey: 'key-1',
    });
    expect(getGuestSession().orderToken).toBe('order-token');
  });

  it('checks out a member without guest details', async () => {
    mockApi.mockResolvedValue({ order: makeOrder(), payment: REDIRECT_PAYMENT, guestToken: null });

    await createCheckout({ ...REQUEST, guest: null }, 'key-2');

    expect(mockApi.mock.lastCall?.[1]?.body).toEqual(REQUEST);
    expect(getGuestSession().orderToken).toBeUndefined();
  });

  it('reads, syncs and retries an order with the guest order token', async () => {
    setGuestSession({ orderToken: 'order-token' });
    const headers = { 'X-Order-Token': 'order-token' };
    mockApi.mockResolvedValueOnce(makeOrder()).mockResolvedValueOnce(makeOrder());
    mockApi.mockResolvedValueOnce({ payment: REDIRECT_PAYMENT });

    await getOrder('order 1');
    expect(mockApi).toHaveBeenLastCalledWith('/orders/order%201', { headers });
    await syncOrder('order-1');
    expect(mockApi).toHaveBeenLastCalledWith('/orders/order-1/sync', { method: 'POST', headers });
    await expect(payInstallment('order-1', 1, 'key-3')).resolves.toEqual(REDIRECT_PAYMENT);
    expect(mockApi).toHaveBeenLastCalledWith('/orders/order-1/installments/1/pay', {
      method: 'POST',
      headers,
      idempotencyKey: 'key-3',
    });
    mockApi.mockResolvedValueOnce(makeOrder({ status: 'cancelled', pendingPayment: null }));
    await cancelOrder('order-1');
    expect(mockApi).toHaveBeenLastCalledWith('/orders/order-1/cancel', { method: 'POST', headers });
  });
});
