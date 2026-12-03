import { api } from '@/lib/api-client';
import { TEST_ACCOUNT } from '@/test/account';

import { updateProfile } from './api';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

const mockApi = jest.mocked(api);

describe('profile api', () => {
  it('saves profile changes with PATCH /account/profile', async () => {
    mockApi.mockResolvedValue(TEST_ACCOUNT);

    await expect(updateProfile({ firstName: 'Janet' })).resolves.toEqual(TEST_ACCOUNT);

    expect(mockApi).toHaveBeenCalledWith('/account/profile', {
      method: 'PATCH',
      body: { firstName: 'Janet' },
    });
  });
});
