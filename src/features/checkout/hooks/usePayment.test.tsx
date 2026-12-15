import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { openExternalPage } from '@/lib/navigate';

import type { Payment } from '../schemas';
import { usePayment } from './usePayment';

jest.mock('@/lib/navigate', () => ({ openExternalPage: jest.fn() }));

// The staging test page, as POST /checkout answers for the fake provider (api-reference →
// Checkout: `mode: "redirect"` with a `checkoutUrl`).
const TEST_PAGE_PAYMENT: Payment = {
  id: 'pay-1',
  provider: 'fake',
  amount: 14_900,
  currency: 'USD',
  mode: 'redirect',
  checkoutUrl: 'https://api.example.com/v1/dev/checkout/PAY-REF',
  clientSecret: null,
  publishableKey: null,
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function pageShow(persisted: boolean) {
  const event = new Event('pageshow') as PageTransitionEvent;
  Object.defineProperty(event, 'persisted', { value: persisted });
  window.dispatchEvent(event);
}

describe('usePayment', () => {
  it('stays busy while the browser leaves for the payment page', async () => {
    const { result } = renderHook(() => usePayment(() => Promise.resolve(TEST_PAGE_PAYMENT)), {
      wrapper,
    });

    act(() => result.current.mutate());

    await waitFor(() =>
      expect(openExternalPage).toHaveBeenCalledWith(TEST_PAGE_PAYMENT.checkoutUrl),
    );
    expect(result.current.isBusy).toBe(true);
  });

  it('uses a new key once the API has answered, so a later click is a new payment', async () => {
    const start = jest.fn().mockResolvedValue(TEST_PAGE_PAYMENT);
    const { result } = renderHook(() => usePayment(start), { wrapper });

    act(() => result.current.mutate());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    act(() => result.current.mutate());
    await waitFor(() => expect(start).toHaveBeenCalledTimes(2));

    expect(start.mock.calls[1]?.[0]).not.toBe(start.mock.calls[0]?.[0]);
  });

  it('is ready again when Back restores the page from the browser cache', async () => {
    const { result } = renderHook(() => usePayment(() => Promise.resolve(TEST_PAGE_PAYMENT)), {
      wrapper,
    });
    act(() => result.current.mutate());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    act(() => pageShow(false));
    expect(result.current.isBusy).toBe(true);

    act(() => pageShow(true));
    expect(result.current.isBusy).toBe(false);
  });
});
