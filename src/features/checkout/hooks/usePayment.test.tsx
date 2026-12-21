import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { ApiError } from '@/lib/api-client';

import { EMBEDDED_PAYMENT, NOT_STRIPE_PAYMENT } from '../test-data';
import { PaymentNotOpenableError, usePayment } from './usePayment';

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('usePayment', () => {
  it("gives Stripe's card form its secret and key", async () => {
    const { result } = renderHook(() => usePayment(() => Promise.resolve(EMBEDDED_PAYMENT)), {
      wrapper,
    });

    act(() => result.current.mutate());

    await waitFor(() =>
      expect(result.current.embedded).toEqual({
        clientSecret: 'cs_test_secret',
        publishableKey: 'pk_test_key',
      }),
    );
    expect(result.current.isBusy).toBe(false);
  });

  it('refuses anything but Stripe (user: Stripe only)', async () => {
    const { result } = renderHook(() => usePayment(() => Promise.resolve(NOT_STRIPE_PAYMENT)), {
      wrapper,
    });

    act(() => result.current.mutate());

    await waitFor(() => expect(result.current.error).toBeInstanceOf(PaymentNotOpenableError));
    expect(result.current.embedded).toBeNull();
  });

  it('uses a new key once the API has answered, so a later click is a new payment', async () => {
    const start = jest.fn().mockResolvedValue(EMBEDDED_PAYMENT);
    const { result } = renderHook(() => usePayment(start), { wrapper });

    act(() => result.current.mutate());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    act(() => result.current.mutate());
    await waitFor(() => expect(start).toHaveBeenCalledTimes(2));

    expect(start.mock.calls[1]?.[0]).not.toBe(start.mock.calls[0]?.[0]);
  });

  it('asks again with the same key while the API is still processing (409)', async () => {
    const start = jest
      .fn()
      .mockRejectedValueOnce(new ApiError(409, { code: 'idempotency_in_progress' }))
      .mockResolvedValue(EMBEDDED_PAYMENT);
    const { result } = renderHook(() => usePayment(start), { wrapper });

    act(() => result.current.mutate());

    await waitFor(() => expect(result.current.isSuccess).toBe(true), { timeout: 3000 });
    expect(start.mock.calls[1]?.[0]).toBe(start.mock.calls[0]?.[0]);
  });
});
