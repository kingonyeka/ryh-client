import { screen } from '@testing-library/react';

import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { MemberOrPublicShell } from './MemberOrPublicShell';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/certificates/cert-1',
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('./PortalShell', () => ({
  PortalShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="portal">{children}</div>
  ),
}));

describe('MemberOrPublicShell', () => {
  it('gives a visitor the plain frame with Help', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<MemberOrPublicShell>Page</MemberOrPublicShell>);

    expect(await screen.findByText('Page')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Help' })).toHaveAttribute('href', '/contact');
    expect(screen.queryByTestId('portal')).not.toBeInTheDocument();
  });

  it('gives a member the portal', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    renderWithClient(<MemberOrPublicShell>Page</MemberOrPublicShell>);

    expect(await screen.findByTestId('portal')).toHaveTextContent('Page');
  });
});
