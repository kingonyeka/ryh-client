import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api';
import type { AppNotification, NotificationPage } from '../schemas';
import { NotificationBell } from './NotificationBell';

let mockPathname = '/home';
jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));
jest.mock('../api', () => ({
  getNotifications: jest.fn(),
  markNotificationRead: jest.fn(),
  markAllNotificationsRead: jest.fn(),
}));

const mockGet = jest.mocked(getNotifications);
const now = new Date();
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

// GET /notifications, as the API reference shows it.
function makeNotification(overrides: Partial<AppNotification> = {}): AppNotification {
  return {
    id: 'n1',
    category: 'reportsAndResults',
    title: 'Your consultation report is ready',
    body: 'Reviewed and approved by your consultant.',
    link: '/reports/123',
    readAt: null,
    createdAt: now.toISOString(),
    ...overrides,
  };
}

function page(overrides: Partial<NotificationPage> = {}): NotificationPage {
  return {
    notifications: [
      makeNotification(),
      makeNotification({
        id: 'n2',
        category: null,
        title: 'Your password was changed',
        body: null,
        link: null,
        readAt: daysAgo(2),
        createdAt: daysAgo(2),
      }),
    ],
    unreadCount: 1,
    nextBefore: null,
    ...overrides,
  };
}

const bell = () => screen.getByRole('button', { name: /^Notifications/ });
const panel = () => screen.getByRole('region', { name: 'Notifications' });

describe('NotificationBell', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockPathname = '/home';
    mockGet.mockResolvedValue(page());
  });

  it('shows how many are unread, and the list by day when pressed', async () => {
    const user = userEvent.setup();
    renderWithClient(<NotificationBell />);

    expect(await screen.findByRole('button', { name: 'Notifications, 1 unread' })).toBeVisible();
    await user.click(bell());

    expect(bell()).toHaveAttribute('aria-expanded', 'true');
    expect(panel()).toHaveFocus();
    const today = within(panel()).getByRole('region', { name: 'Today' });
    expect(
      within(today).getByRole('link', { name: /Unread: Your consultation report is ready/ }),
    ).toHaveAttribute('href', '/reports/123');
    const earlier = within(panel()).getByRole('region', { name: 'Earlier' });
    // No link to follow: a button that only marks it read.
    expect(
      within(earlier).getByRole('button', { name: /Your password was changed/ }),
    ).toBeVisible();
    expect(mockGet).toHaveBeenCalledWith(undefined);
  });

  it('marks one read when it is opened', async () => {
    const user = userEvent.setup();
    jest.mocked(markNotificationRead).mockResolvedValue({ unreadCount: 0 });
    renderWithClient(<NotificationBell />);
    await user.click(await screen.findByRole('button', { name: 'Notifications, 1 unread' }));

    await user.click(within(panel()).getByRole('link', { name: /Your consultation report/ }));

    expect(jest.mocked(markNotificationRead).mock.calls[0]?.[0]).toBe('n1');
    expect(await screen.findByRole('button', { name: 'Notifications' })).toBeVisible();
    expect(within(panel()).queryByText(/Unread:/)).not.toBeInTheDocument();
  });

  it('marks them all read', async () => {
    const user = userEvent.setup();
    jest.mocked(markAllNotificationsRead).mockResolvedValue({ unreadCount: 0 });
    renderWithClient(<NotificationBell />);
    await user.click(await screen.findByRole('button', { name: 'Notifications, 1 unread' }));

    await user.click(within(panel()).getByRole('button', { name: 'Mark all read' }));

    expect(await screen.findByRole('button', { name: 'Notifications' })).toBeVisible();
    expect(
      within(panel()).queryByRole('button', { name: 'Mark all read' }),
    ).not.toBeInTheDocument();
  });

  it('shows 9+ for more than nine, and loads earlier ones', async () => {
    const user = userEvent.setup();
    mockGet.mockResolvedValueOnce(page({ unreadCount: 12, nextBefore: 'cursor-2' }));
    mockGet.mockResolvedValueOnce(page({ unreadCount: 12, nextBefore: 'cursor-2' }));
    mockGet.mockResolvedValueOnce(
      page({
        notifications: [
          makeNotification({ id: 'n3', title: 'Week 3 replay is ready', createdAt: daysAgo(9) }),
        ],
        unreadCount: 12,
        nextBefore: null,
      }),
    );
    renderWithClient(<NotificationBell />);

    expect(await screen.findByText('9+')).toBeVisible();
    await user.click(bell());
    await user.click(await within(panel()).findByRole('button', { name: 'Show earlier' }));

    expect(await within(panel()).findByText('Week 3 replay is ready')).toBeVisible();
    expect(mockGet).toHaveBeenLastCalledWith('cursor-2');
    expect(within(panel()).queryByRole('button', { name: 'Show earlier' })).not.toBeInTheDocument();
  });

  it('says when there is nothing new, and when the list cannot be loaded', async () => {
    const user = userEvent.setup();
    mockGet.mockResolvedValue(page({ notifications: [], unreadCount: 0 }));
    const { unmount } = renderWithClient(<NotificationBell />);
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
    await user.click(bell());
    expect(await within(panel()).findByText("You're all caught up")).toBeVisible();
    unmount();

    mockGet.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<NotificationBell />);
    await user.click(bell());
    expect(await within(panel()).findByText("We couldn't load your notifications")).toBeVisible();
    mockGet.mockResolvedValue(page());
    await user.click(within(panel()).getByRole('button', { name: 'Try again' }));
    expect(await within(panel()).findByText('Your consultation report is ready')).toBeVisible();
  });

  it('closes with Esc or the close button, giving the focus back to the bell', async () => {
    const user = userEvent.setup();
    renderWithClient(<NotificationBell />);
    await screen.findByRole('button', { name: 'Notifications, 1 unread' });

    await user.click(bell());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
    expect(bell()).toHaveFocus();

    await user.click(bell());
    await user.click(within(panel()).getByRole('button', { name: 'Close notifications' }));
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
  });
});
