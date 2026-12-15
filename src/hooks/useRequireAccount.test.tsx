import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';

import { useRequireAccount } from './useRequireAccount';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useRequireAccount', () => {
  beforeEach(() => mockReplace.mockReset());

  it('returns the signed-in account and stays on the page', async () => {
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);

    const { result } = renderHook(() => useRequireAccount(), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual(TEST_ACCOUNT));
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('sends signed-out visitors to log in', async () => {
    mockGetCurrentAccount.mockResolvedValue(null);

    renderHook(() => useRequireAccount(), { wrapper });

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
  });

  it('brings them back to a page an email linked to', async () => {
    mockGetCurrentAccount.mockResolvedValue(null);

    renderHook(() => useRequireAccount('/orders/order-1'), { wrapper });

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Forders%2Forder-1'),
    );
  });
});
