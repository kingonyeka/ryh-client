import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { getCurrentAccount } from '@/lib/auth';

import { getPlatformStatus } from '../api';
import { makeStatus } from '../test-data';
import { FLAGS, useFlag } from './useFlag';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getPlatformStatus: jest.fn() }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useFlag', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
  });

  it('turns a feature off only when the API lists its flag as false', async () => {
    jest
      .mocked(getPlatformStatus)
      .mockResolvedValue(makeStatus({ flags: { 'coaching.waitlist': false } }));
    const { result } = renderHook(() => useFlag(FLAGS.coachingWaitlist), { wrapper });

    expect(result.current).toBe(true);
    await waitFor(() => expect(result.current).toBe(false));
  });

  it('leaves a feature on when its flag is missing, or the status fails', async () => {
    jest.mocked(getPlatformStatus).mockResolvedValue(makeStatus({ flags: { reviews: false } }));
    const listed = renderHook(() => useFlag(FLAGS.coachingWaitlist), { wrapper });
    await waitFor(() => expect(getPlatformStatus).toHaveBeenCalled());
    expect(listed.result.current).toBe(true);

    jest.mocked(getPlatformStatus).mockRejectedValue(new Error('offline'));
    const failed = renderHook(() => useFlag(FLAGS.coachingWaitlist), { wrapper });
    await waitFor(() => expect(getPlatformStatus).toHaveBeenCalledTimes(2));
    expect(failed.result.current).toBe(true);
  });
});
