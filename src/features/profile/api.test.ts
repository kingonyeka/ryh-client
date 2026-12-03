import { api } from '@/lib/api-client';
import { TEST_ACCOUNT } from '@/test/account';

import { changePassword, removePhoto, undoPhoto, updateProfile, uploadPhoto } from './api';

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
});
