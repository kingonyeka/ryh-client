import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getAccessToken, logout, setAccessToken } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { UserMenu } from './UserMenu';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/auth', () => ({ ...jest.requireActual('@/lib/auth'), logout: jest.fn() }));

const mockLogout = jest.mocked(logout);

function renderMenu() {
  return renderWithClient(
    <>
      <UserMenu account={TEST_ACCOUNT} />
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

  it('opens on click with Profile & Settings and Logout, focusing the first', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(menuButton());

    expect(screen.getByRole('menu', { name: 'Jane, account menu' })).toBeVisible();
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
    const profile = screen.getByRole('menuitem', { name: 'Profile & Settings' });
    expect(profile).toHaveAttribute('href', '/profile');
    expect(profile).toHaveFocus();
    expect(screen.getByRole('menuitem', { name: 'My notes' })).toHaveAttribute('href', '/notes');
    expect(screen.getByRole('menuitem', { name: 'My Calendar' })).toHaveAttribute(
      'href',
      '/calendar',
    );
    expect(screen.getByRole('menuitem', { name: 'My weight journey' })).toHaveAttribute(
      'href',
      '/progress/weight',
    );
    expect(screen.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
  });

  it('opens with the down arrow and moves between the items with the arrow keys', async () => {
    const user = userEvent.setup();
    renderMenu();
    menuButton().focus();

    await user.keyboard('{ArrowDown}');
    const profile = screen.getByRole('menuitem', { name: 'Profile & Settings' });
    const logOut = screen.getByRole('menuitem', { name: 'Logout' });
    expect(profile).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'My notes' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'My Calendar' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'My weight journey' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Help & tour' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(logOut).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(profile).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(logOut).toHaveFocus();
    await user.keyboard('{Home}');
    expect(profile).toHaveFocus();
    await user.keyboard('{End}');
    expect(logOut).toHaveFocus();
  });

  it('closes after choosing Profile & Settings', async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(menuButton());

    await user.click(screen.getByRole('menuitem', { name: 'Profile & Settings' }));

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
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
    await user.click(screen.getByRole('separator'));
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
    await user.click(screen.getByRole('menuitem', { name: 'Logout' }));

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
    await user.click(screen.getByRole('menuitem', { name: 'Logout' }));

    expect(await screen.findByRole('menuitem', { name: 'Logging out…' })).toBeDisabled();
  });

  it('still leaves the page when logging out fails on the server', async () => {
    const user = userEvent.setup();
    mockLogout.mockRejectedValue(new TypeError('Failed to fetch'));
    renderMenu();

    await user.click(menuButton());
    await user.click(screen.getByRole('menuitem', { name: 'Logout' }));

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
