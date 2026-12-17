import { render, screen, within } from '@testing-library/react';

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
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);

describe('PortalHeader', () => {
  it('shows the logo, a bell that is not live yet and, once loaded, the member menu', async () => {
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    renderWithClient(<PortalHeader />);

    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /account menu/ })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Jane, account menu' })).toBeVisible();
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
  });
});

describe('PortalTabs', () => {
  it.each(['top', 'bottom'] as const)(
    'marks Home as the current page and the unbuilt tabs as disabled (%s)',
    (variant) => {
      mockPathname = '/home';
      render(<PortalTabs variant={variant} />);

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
      for (const name of ['Learn', 'Messages']) {
        const tab = within(nav).getByRole('link', { name });
        expect(tab).toHaveAttribute('aria-disabled', 'true');
        expect(tab).not.toHaveAttribute('href');
        expect(tab).not.toHaveAttribute('tabindex');
      }
    },
  );

  it('keeps Consultations current on the page of one consultation', () => {
    mockPathname = '/consultations/bk-1';
    render(<PortalTabs variant="top" />);

    expect(screen.getByRole('link', { name: 'Consultations' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('does not mark Home as current on a page outside the tabs', () => {
    mockPathname = '/profile';
    render(<PortalTabs variant="top" />);

    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
});
