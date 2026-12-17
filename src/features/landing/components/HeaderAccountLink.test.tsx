import { render, screen } from '@testing-library/react';

import { useAccount } from '@/hooks/useAccount';

import { HeaderAccountLink } from './HeaderAccountLink';

jest.mock('@/hooks/useAccount', () => ({ useAccount: jest.fn() }));

const mockUseAccount = jest.mocked(useAccount);

function accountState(data: unknown, isPending = false, failureCount = 0) {
  mockUseAccount.mockReturnValue({ data, isPending, failureCount } as ReturnType<
    typeof useAccount
  >);
}

describe('HeaderAccountLink', () => {
  it('offers Sign in to visitors', () => {
    accountState(undefined);
    render(<HeaderAccountLink />);

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('takes logged-in members to their dashboard', () => {
    accountState({ firstName: 'Jane' });
    render(<HeaderAccountLink variant="menu" />);

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/home');
  });

  it('shimmers in the button’s place until it knows who is here', () => {
    accountState(undefined, true);
    render(<HeaderAccountLink />);

    expect(screen.getByRole('status', { name: 'Loading your account' })).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('offers Sign in after a first failure, while the app keeps trying', () => {
    accountState(undefined, true, 1);
    render(<HeaderAccountLink />);

    expect(screen.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });
});
