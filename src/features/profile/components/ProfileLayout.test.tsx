import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getCurrentAccount, logout } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { ProfileLayout } from './ProfileLayout';
import { SectionComingSoon } from './SectionComingSoon';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  usePathname: () => '/profile/security',
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
  logout: jest.fn(),
}));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);
const mockLogout = jest.mocked(logout);

function renderLayout() {
  return renderWithClient(
    <ProfileLayout>
      <SectionComingSoon title="Change password" />
    </ProfileLayout>,
  );
}

describe('ProfileLayout', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockGetCurrentAccount.mockReset();
    mockLogout.mockReset();
  });

  it('shows the title, the settings tabs and, once loaded, the tab page', async () => {
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    renderLayout();

    expect(screen.getByRole('heading', { level: 1, name: 'Profile & settings' })).toBeVisible();
    expect(screen.getByText('Loading your account…')).toHaveAttribute('role', 'status');
    const tabs = ['Profile', 'Notifications', 'Security', 'Payments & receipts'];
    for (const name of tabs) expect(screen.getByRole('link', { name })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Security' })).toHaveAttribute('aria-current', 'page');

    expect(await screen.findByRole('heading', { name: 'Change password' })).toBeVisible();
    expect(screen.queryByText('Loading your account…')).not.toBeInTheDocument();
  });

  it('sends signed-out visitors to log in without showing the page', async () => {
    mockGetCurrentAccount.mockResolvedValue(null);
    renderLayout();

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    expect(screen.queryByRole('heading', { name: 'Change password' })).not.toBeInTheDocument();
  });

  it('offers to try again when the account fails to load', async () => {
    const user = userEvent.setup();
    mockGetCurrentAccount.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    renderLayout();

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your account");
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Change password' })).toBeVisible();
  });

  it('signs out and goes to log in', async () => {
    const user = userEvent.setup();
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    mockLogout.mockResolvedValue(undefined);
    renderLayout();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(mockLogout).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/login'));
  });

  it('says it is signing out while the request runs', async () => {
    const user = userEvent.setup();
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    mockLogout.mockReturnValue(new Promise(() => {}));
    renderLayout();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('button', { name: 'Signing out…' })).toBeDisabled();
  });
});
