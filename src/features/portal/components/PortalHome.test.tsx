import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { setAccessToken, type Account } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getCurrentAccount } from '../api';
import { PortalHome } from './PortalHome';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

// Session restore itself is covered in ../api.test.ts.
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

describe('PortalHome', () => {
  beforeEach(() => {
    setAccessToken(null);
    mockPush.mockReset();
    mockReplace.mockReset();
    mockGetCurrentAccount.mockReset();
  });

  it('greets the signed-in person by first name once the account loads', async () => {
    mockGetCurrentAccount.mockResolvedValue(ACCOUNT);
    renderWithClient(<PortalHome />);

    expect(screen.getByText('Loading your account…')).toHaveAttribute('role', 'status');
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
    expect(screen.queryByText('Loading your account…')).not.toBeInTheDocument();
  });

  it('sends signed-out visitors to log in', async () => {
    mockGetCurrentAccount.mockResolvedValue(null);
    renderWithClient(<PortalHome />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('offers to try again when the account cannot be loaded', async () => {
    const user = userEvent.setup();
    mockGetCurrentAccount.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    mockGetCurrentAccount.mockResolvedValueOnce(ACCOUNT);
    renderWithClient(<PortalHome />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your account");
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Welcome, Jane' })).toBeVisible();
  });
});
