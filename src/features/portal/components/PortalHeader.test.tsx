import { render, screen, within } from '@testing-library/react';

import type { Account } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getCurrentAccount } from '../api';
import { Avatar } from './Avatar';
import { PortalHeader } from './PortalHeader';
import { PortalShell } from './PortalShell';
import { PortalTabs } from './PortalTabs';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('../api', () => ({ getCurrentAccount: jest.fn() }));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);

const ACCOUNT: Account = {
  id: 'user-1',
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '+15550142290',
  emailVerified: true,
  phoneVerified: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  hasPassword: true,
};

describe('PortalHeader', () => {
  it('shows the logo, a bell that is not live yet and, once loaded, the member menu', async () => {
    mockGetCurrentAccount.mockResolvedValue(ACCOUNT);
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
      render(<PortalTabs variant={variant} currentHref="/home" />);

      const nav = screen.getByRole('navigation', { name: 'Main' });
      expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      for (const name of ['Consultations', 'Learn', 'Reports', 'Messages']) {
        const tab = within(nav).getByRole('link', { name });
        expect(tab).toHaveAttribute('aria-disabled', 'true');
        expect(tab).not.toHaveAttribute('href');
        expect(tab).not.toHaveAttribute('tabindex');
      }
    },
  );

  it('does not mark Home as current on another page', () => {
    render(<PortalTabs variant="top" currentHref="/settings" />);

    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
});

describe('Avatar', () => {
  it.each([
    ['Jane Test', 'J'],
    ['  amaka obi', 'A'],
    ['', '?'],
  ])('shows the initial of %p as %p, hidden from screen readers', (fullName, initial) => {
    const { container } = render(<Avatar fullName={fullName} />);

    expect(container.firstChild).toHaveTextContent(initial);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});
