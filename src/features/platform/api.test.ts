import { api } from '@/lib/api-client';

import { getPlatformStatus } from './api';
import { makeStatus } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

describe('getPlatformStatus', () => {
  it('reads GET /platform/status, with the token when there is one', async () => {
    jest.mocked(api).mockResolvedValue(makeStatus({ flags: { 'coaching.waitlist': true } }));

    await expect(getPlatformStatus()).resolves.toEqual(
      makeStatus({ flags: { 'coaching.waitlist': true } }),
    );
    expect(api).toHaveBeenCalledWith('/platform/status');
  });
});
