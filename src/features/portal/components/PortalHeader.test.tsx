import { act, screen, within } from '@testing-library/react';

import { api } from '@/lib/api-client';
import { openLiveMessages } from '@/features/messages/live-socket';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { PortalHeader } from './PortalHeader';
import { PortalShell } from './PortalShell';
import { PortalTabs } from './PortalTabs';

let mockPathname = '/home';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => mockPathname,
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));

jest.mock('@/features/messages/live-socket', () => ({ openLiveMessages: jest.fn() }));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);

describe('PortalHeader', () => {
  it('shows the logo and, once loaded, the notifications bell and the member menu', async () => {
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(api).mockResolvedValue({ notifications: [], unreadCount: 0, nextBefore: null });
    renderWithClient(<PortalHeader />);

    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('button', { name: /Notifications/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /account menu/ })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Jane, account menu' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeEnabled();
  });

  it('offers to log in to someone without an account (a shared certificate)', async () => {
    mockGetCurrentAccount.mockResolvedValue(null);
    renderWithClient(<PortalHeader />);

    expect(await screen.findByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
  });
});

describe('PortalShell', () => {
  it('puts the page between the header and the main navigation', () => {
    mockGetCurrentAccount.mockReturnValue(new Promise(() => {}));
    renderWithClient(
      <PortalShell>
        <main>Page content</main>
      </PortalShell>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Page content');
    // One in the header (desktop), one at the bottom (mobile); CSS shows one at a time.
    expect(screen.getAllByRole('navigation', { name: 'Main' })).toHaveLength(2);
    expect(openLiveMessages).not.toHaveBeenCalled();
  });

  it('puts the dot on Messages as a message arrives, on any page', async () => {
    jest.useFakeTimers({ advanceTimers: true });
    let unread = 0;
    mockPathname = '/home';
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(openLiveMessages).mockReturnValue({ typing: jest.fn(), close: jest.fn() });
    jest.mocked(api).mockImplementation(async (path) => {
      if (path === '/messages') {
        return { conversations: [], unread, canMessage: true, replyHours: null };
      }
      if (path.startsWith('/notifications')) {
        // As catalog/messages.ts writes it, a moment after the message.
        const news = {
          id: 'n-1',
          category: 'consultationTeamMessages',
          title: 'New message from Amara Okafor',
          body: 'Thank you',
          link: '/messages/c-1',
          readAt: null,
          createdAt: new Date().toISOString(),
        };
        return { notifications: unread ? [news] : [], unreadCount: unread, nextBefore: null };
      }
      throw new Error(`Not faked: ${path}`);
    });
    renderWithClient(
      <PortalShell>
        <main>Page content</main>
      </PortalShell>,
    );
    await screen.findByRole('button', { name: 'Jane, account menu' });
    expect(screen.queryByText(/unread$/)).not.toBeInTheDocument();

    unread = 1;
    const { onEvent } = jest.mocked(openLiveMessages).mock.calls[0]![0];
    await act(async () => onEvent({ type: 'message.created', conversationId: 'c-1' }));

    expect(await screen.findAllByText('1 unread')).toHaveLength(2);
    expect(openLiveMessages).toHaveBeenCalledTimes(1);
    await act(() => jest.advanceTimersByTimeAsync(2000));
    expect(await screen.findByText('1 new notification')).toBeVisible();
    expect(screen.getByText('New message from Amara Okafor')).toBeVisible();
    jest.useRealTimers();
  });
});

describe('PortalTabs', () => {
  it.each(['top', 'bottom'] as const)(
    'marks Home as the current page and links every tab (%s)',
    (variant) => {
      mockPathname = '/home';
      renderWithClient(<PortalTabs variant={variant} />);

      const nav = screen.getByRole('navigation', { name: 'Main' });
      expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(within(nav).getByRole('link', { name: 'Consultations' })).toHaveAttribute(
        'href',
        '/consultations',
      );
      expect(within(nav).getByRole('link', { name: 'Reports' })).toHaveAttribute(
        'href',
        '/reports',
      );
      expect(within(nav).getByRole('link', { name: 'Messages' })).toHaveAttribute(
        'href',
        '/messages',
      );
      expect(within(nav).getByRole('link', { name: 'Learn' })).toHaveAttribute('href', '/learn');
    },
  );

  it('puts a dot on Messages while there is something unread', async () => {
    mockPathname = '/home';
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    jest
      .mocked(api)
      .mockResolvedValue({ conversations: [], unread: 2, canMessage: true, replyHours: null });
    renderWithClient(<PortalTabs variant="top" />);

    expect(await screen.findByRole('link', { name: '2 unread Messages' })).toBeInTheDocument();
  });

  it('keeps Consultations current on the page of one consultation', () => {
    mockPathname = '/consultations/bk-1';
    renderWithClient(<PortalTabs variant="top" />);

    expect(screen.getByRole('link', { name: 'Consultations' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it.each(['/certificates', '/certificates/cert-1'])(
    'keeps Learn current on the certificates (%s)',
    (pathname) => {
      mockPathname = pathname;
      renderWithClient(<PortalTabs variant="top" />);

      expect(screen.getByRole('link', { name: 'Learn' })).toHaveAttribute('aria-current', 'page');
    },
  );

  it('does not mark Home as current on a page outside the tabs', () => {
    mockPathname = '/profile';
    renderWithClient(<PortalTabs variant="top" />);

    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
});
