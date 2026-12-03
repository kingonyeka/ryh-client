import { api } from '@/lib/api-client';
import { TEST_ACCOUNT } from '@/test/account';

import {
  changePassword,
  getBillingHistory,
  getNotificationPreferences,
  removePhoto,
  resetNotificationPreferences,
  undoPhoto,
  updateNotificationPreferences,
  updateProfile,
  uploadPhoto,
} from './api';
import { BILLING_FIXTURES } from './fixtures/billing';
import { TEST_PREFERENCES } from './test-preferences';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

const mockApi = jest.mocked(api);

describe('profile api', () => {
  beforeEach(() => mockApi.mockReset());

  it('saves profile changes with PATCH /account/profile', async () => {
    mockApi.mockResolvedValue(TEST_ACCOUNT);

    await expect(updateProfile({ firstName: 'Janet' })).resolves.toEqual(TEST_ACCOUNT);

    expect(mockApi).toHaveBeenCalledWith('/account/profile', {
      method: 'PATCH',
      body: { firstName: 'Janet' },
    });
  });

  it('uploads the photo as form data with PUT /account/photo', async () => {
    mockApi.mockResolvedValue(TEST_ACCOUNT);
    const photo = new Blob(['jpeg'], { type: 'image/jpeg' });

    await uploadPhoto(photo);

    const [path, options] = mockApi.mock.calls[0] as [string, { method: string; body: FormData }];
    expect(path).toBe('/account/photo');
    expect(options.method).toBe('PUT');
    const sent = options.body.get('photo');
    expect(sent).toBeInstanceOf(File);
    expect((sent as File).name).toBe('photo.jpg');
  });

  it('removes and undoes the photo', async () => {
    mockApi.mockResolvedValue(TEST_ACCOUNT);

    await removePhoto();
    await undoPhoto();

    expect(mockApi).toHaveBeenCalledWith('/account/photo', { method: 'DELETE' });
    expect(mockApi).toHaveBeenCalledWith('/account/photo/undo', { method: 'POST' });
  });

  it('changes the password with POST /account/password', async () => {
    mockApi.mockResolvedValue({ passwordUpdated: true });
    const change = { currentPassword: 'Reclaim2026', newPassword: 'Fresh2026Start' };

    await changePassword(change);

    expect(mockApi).toHaveBeenCalledWith('/account/password', { method: 'POST', body: change });
  });

  it('reads, saves and resets notification preferences', async () => {
    mockApi.mockResolvedValue(TEST_PREFERENCES);
    const update = { quietHours: { enabled: false } };

    await expect(getNotificationPreferences()).resolves.toEqual(TEST_PREFERENCES);
    await updateNotificationPreferences(update);
    await resetNotificationPreferences();

    const path = '/account/notification-preferences';
    expect(mockApi).toHaveBeenCalledWith(path);
    expect(mockApi).toHaveBeenCalledWith(path, { method: 'PUT', body: update });
    expect(mockApi).toHaveBeenCalledWith(path, { method: 'DELETE' });
  });

  it('rejects notification preferences in an unexpected shape', async () => {
    mockApi.mockResolvedValue({ channels: 'none' });

    await expect(getNotificationPreferences()).rejects.toThrow();
  });

  it('serves the billing history from fixtures until the commerce API exists', async () => {
    await expect(getBillingHistory()).resolves.toBe(BILLING_FIXTURES);
    expect(mockApi).not.toHaveBeenCalled();
  });
});
