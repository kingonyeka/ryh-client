import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getAccessToken, logout, setAccessToken, type Account } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { UserMenu } from './UserMenu';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/auth', () => ({ ...jest.requireActual('@/lib/auth'), logout: jest.fn() }));

const mockLogout = jest.mocked(logout);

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

function renderMenu() {
  return renderWithClient(
    <>
      <UserMenu account={ACCOUNT} />
      <p>Somewhere else on the page</p>
    </>,
  );
}

function menuButton() {
  return screen.getByRole('button', { name: 'Jane, account menu' });
}

describe('UserMenu', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockLogout.mockReset();
    setAccessToken(null);
  });

  it('is a closed menu button showing the first name and initial', () => {
    renderMenu();

    expect(menuButton()).toHaveAttribute('aria-haspopup', 'menu');
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton()).toHaveTextContent('JJane');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens on click with the member details and moves focus to Log out', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(menuButton());

    const menu = screen.getByRole('menu', { name: 'Jane, account menu' });
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
    expect(menu).toHaveTextContent('Jane Test');
    expect(menu).toHaveTextContent('test@example.com');
    expect(screen.getByRole('menuitem', { name: 'Log out' })).toHaveFocus();
  });

  it('opens with the down arrow and keeps focus on the items with the arrow keys', async () => {
    const user = userEvent.setup();
    renderMenu();
    menuButton().focus();

    await user.keyboard('{ArrowDown}');
    const logOut = screen.getByRole('menuitem', { name: 'Log out' });
    expect(logOut).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(logOut).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(logOut).toHaveFocus();
    await user.keyboard('{End}');
    expect(logOut).toHaveFocus();
    await user.keyboard('{Home}');
    expect(logOut).toHaveFocus();
  });

  it('closes on Escape and gives focus back to the button', async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(menuButton());

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(menuButton()).toHaveFocus();
  });

  it('closes when clicking outside it, when tabbing away, and on a second click', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(menuButton());
    await user.click(screen.getByText('Somewhere else on the page'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(menuButton());
    await user.tab();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(menuButton());
    await user.click(screen.getByText('Jane Test'));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(menuButton());
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('logs out, says so and goes to log in', async () => {
    const user = userEvent.setup();
    setAccessToken('token');
    mockLogout.mockImplementation(async () => setAccessToken(null));
    renderMenu();

    await user.click(menuButton());
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }));

    expect(mockLogout).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/login'));
    expect(await screen.findByText("You've been logged out safely.")).toBeVisible();
    expect(getAccessToken()).toBeNull();
  });

  it('says it is logging out while the request runs', async () => {
    const user = userEvent.setup();
    mockLogout.mockReturnValue(new Promise(() => {}));
    renderMenu();

    await user.click(menuButton());
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }));

    expect(await screen.findByRole('menuitem', { name: 'Logging out…' })).toBeDisabled();
  });

  it('still leaves the page when logging out fails on the server', async () => {
    const user = userEvent.setup();
    mockLogout.mockRejectedValue(new TypeError('Failed to fetch'));
    renderMenu();

    await user.click(menuButton());
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/login'));
  });

  it('stays closed for keys other than the down arrow on the button', async () => {
    const user = userEvent.setup();
    renderMenu();

    menuButton().focus();
    await user.keyboard('{ArrowUp}a');

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
