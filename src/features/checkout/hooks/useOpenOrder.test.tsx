import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { getOrder } from '../api';
import { makeOrder } from '../test-data';
import { useOpenOrder, useRememberOrder } from './useOpenOrder';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('../api', () => ({ getOrder: jest.fn() }));

function makeWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 60_000 } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('useOpenOrder', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    window.history.replaceState(null, '', '/book/payment?booking=b1');
  });

  it("never goes back to loading for an order just made (Stripe's form is on the page)", () => {
    const { result, rerender } = renderHook(
      ({ orderId }: { orderId?: string }) => ({
        open: useOpenOrder(orderId),
        remember: useRememberOrder(),
      }),
      { wrapper: makeWrapper(), initialProps: {} },
    );
    expect(result.current.open).toMatchObject({ openOrderId: undefined, isChecking: false });

    act(() => result.current.remember(makeOrder()));
    expect(window.location.search).toBe('?booking=b1&order=order-1');

    // The address now has the order, as useSearchParams reports it.
    rerender({ orderId: 'order-1' });
    expect(result.current.open).toMatchObject({ openOrderId: 'order-1', isChecking: false });
    expect(getOrder).not.toHaveBeenCalled();
  });

  it('moves on to the confirmation once the order is paid', async () => {
    jest.mocked(getOrder).mockResolvedValue(makeOrder({ status: 'active', pendingPayment: null }));
    const { result } = renderHook(() => useOpenOrder('order-1'), { wrapper: makeWrapper() });

    expect(result.current.isChecking).toBe(true);
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/checkout/complete?order=order-1'),
    );
    expect(result.current).toMatchObject({ openOrderId: undefined, isChecking: true });
  });

  it('ignores a cancelled order, and leaves it to the API when it cannot be read', async () => {
    jest.mocked(getOrder).mockResolvedValueOnce(makeOrder({ status: 'cancelled' }));
    const cancelled = renderHook(() => useOpenOrder('order-1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(cancelled.result.current.isChecking).toBe(false));
    expect(cancelled.result.current.openOrderId).toBeUndefined();

    jest.mocked(getOrder).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const unread = renderHook(() => useOpenOrder('order-1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(unread.result.current.isChecking).toBe(false));
    expect(unread.result.current.openOrderId).toBe('order-1');
  });
});
