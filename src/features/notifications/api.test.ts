import { api } from '@/lib/api-client';

import { getNotifications, markAllNotificationsRead, markNotificationRead } from './api';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

const mockApi = jest.mocked(api);

describe('notifications api', () => {
  beforeEach(() => mockApi.mockReset());

  it('asks for 20 at a time, and the ones before a cursor', async () => {
    mockApi.mockResolvedValue({ notifications: [], unreadCount: 0, nextBefore: null });

    await getNotifications();
    await getNotifications('cursor 2');

    expect(mockApi).toHaveBeenNthCalledWith(1, '/notifications?limit=20');
    expect(mockApi).toHaveBeenNthCalledWith(2, '/notifications?limit=20&before=cursor+2');
  });

  it('marks one or all read, keeping what is still unread', async () => {
    // POST /notifications/:id/read returns the notification with the new count.
    mockApi.mockResolvedValueOnce({
      id: 'n 1',
      readAt: '2026-12-19T10:00:00.000Z',
      unreadCount: 2,
    });
    mockApi.mockResolvedValueOnce({ updated: 2, unreadCount: 0 });

    await expect(markNotificationRead('n 1')).resolves.toEqual({ unreadCount: 2 });
    await expect(markAllNotificationsRead()).resolves.toEqual({ unreadCount: 0 });
    expect(mockApi).toHaveBeenNthCalledWith(1, '/notifications/n%201/read', { method: 'POST' });
    expect(mockApi).toHaveBeenNthCalledWith(2, '/notifications/read-all', { method: 'POST' });
  });
});
