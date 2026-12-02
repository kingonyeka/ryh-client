import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { getAccessToken, setAccessToken } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { checkResetLink, requestPasswordReset, resetPassword } from '../api';
import { apiError } from '../test-data';
import { LoginProvider } from './LoginProvider';
import { ResetPassword } from './ResetPassword';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('../api', () => ({
  checkResetLink: jest.fn(),
  resetPassword: jest.fn(),
  requestPasswordReset: jest.fn(),
}));

const mockCheck = jest.mocked(checkResetLink);
const mockReset = jest.mocked(resetPassword);
const mockRequestReset = jest.mocked(requestPasswordReset);

const TOKEN = 'token-1';
const EXPIRED = apiError(410, 'reset_link_expired', {
  detail: 'This link has expired',
  email: 'test@example.com',
  sentAt: '2026-12-01T09:12:00.000Z',
  expiredAt: '2026-12-01T09:42:00.000Z',
});

function renderPage(token: string | undefined) {
  return renderWithClient(
    <LoginProvider>
      <ResetPassword token={token} />
    </LoginProvider>,
  );
}

function updateButton() {
  return screen.getByRole('button', { name: 'Update password' });
}

async function choosePassword(user: UserEvent, password = 'NewPassword12', confirm = password) {
  await user.type(screen.getByLabelText('New password', { exact: true }), password);
  await user.type(screen.getByLabelText('Confirm new password', { exact: true }), confirm);
}

describe('ResetPassword', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockCheck.mockReset();
    mockReset.mockReset();
    mockRequestReset.mockReset();
    setAccessToken(null);
  });

  it('says a link without a token is not valid, without asking the API', () => {
    renderPage(undefined);

    expect(
      screen.getByRole('heading', { level: 1, name: "This reset link isn't valid" }),
    ).toBeVisible();
    expect(screen.getByLabelText('Email address')).toHaveValue('');
    expect(mockCheck).not.toHaveBeenCalled();
  });

  it('checks the link, then asks for a new password for that account', async () => {
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    renderPage(TOKEN);

    expect(screen.getByText('Checking your link…')).toHaveAttribute('role', 'status');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Choose a new password' }),
    ).toBeVisible();
    expect(
      screen.getByText("For test@example.com. Use something you don't use anywhere else."),
    ).toBeVisible();
    expect(mockCheck).toHaveBeenCalledWith(TOKEN);
  });

  it('shows FP·05 for an expired link and sends a new one to the same email', async () => {
    const user = userEvent.setup();
    mockCheck.mockRejectedValue(EXPIRED);
    mockRequestReset.mockResolvedValue({
      email: 'test@example.com',
      resendAvailableAt: '2026-12-01T10:00:45.000Z',
    });
    renderPage(TOKEN);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link has expired' }),
    ).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(/Sent at .+ · expired at .+/);
    expect(screen.getByLabelText('Email address')).toHaveValue('test@example.com');

    await user.click(screen.getByRole('button', { name: 'Send a new reset link' }));

    expect(mockRequestReset.mock.calls[0]?.[0]).toEqual({ email: 'test@example.com' });
    expect(mockPush).toHaveBeenCalledWith('/forgot-password/sent');
  });

  it('says a made-up link is not valid', async () => {
    mockCheck.mockRejectedValue(apiError(400, 'link_invalid', { detail: 'Not valid' }));
    renderPage(TOKEN);

    expect(
      await screen.findByRole('heading', { level: 1, name: "This reset link isn't valid" }),
    ).toBeVisible();
    expect(screen.queryByText('Reset link expired')).not.toBeInTheDocument();
  });

  it('offers to try again when the link cannot be checked', async () => {
    const user = userEvent.setup();
    mockCheck.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    mockCheck.mockResolvedValueOnce({ email: 'test@example.com' });
    renderPage(TOKEN);

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Choose a new password' }),
    ).toBeVisible();
  });

  it('only allows a strong, matching password, and says when they differ', async () => {
    const user = userEvent.setup();
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    renderPage(TOKEN);
    await screen.findByRole('heading', { name: 'Choose a new password' });

    expect(updateButton()).toBeDisabled();
    await choosePassword(user, 'NewPassword12', 'NewPassword13');
    await user.tab();

    expect(screen.getByText("Passwords don't match.")).toBeVisible();
    expect(updateButton()).toBeDisabled();
  });

  it('updates the password, signs this device out and shows FP·06', async () => {
    const user = userEvent.setup();
    setAccessToken('old-token');
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    mockReset.mockResolvedValue({ passwordUpdated: true });
    renderPage(TOKEN);
    await screen.findByRole('heading', { name: 'Choose a new password' });

    await choosePassword(user);
    await user.click(updateButton());

    expect(mockReset.mock.calls[0]?.[0]).toEqual({ token: TOKEN, password: 'NewPassword12' });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Password updated' }),
    ).toBeVisible();
    expect(screen.getByText('We emailed a confirmation to t•••@example.com.')).toBeVisible();
    expect(getAccessToken()).toBeNull();
  });

  it('says so with a toast when going to log in after the update', async () => {
    const user = userEvent.setup();
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    mockReset.mockResolvedValue({ passwordUpdated: true });
    renderPage(TOKEN);
    await screen.findByRole('heading', { name: 'Choose a new password' });
    await choosePassword(user);
    await user.click(updateButton());

    const logIn = await screen.findByRole('link', { name: 'Log in' });
    expect(logIn).toHaveAttribute('href', '/login');
    // jsdom can't navigate; the toast is queued on click.
    logIn.addEventListener('click', (event) => event.preventDefault());
    await user.click(logIn);

    expect(await screen.findByText('Log in with your new password.')).toBeVisible();
  });

  it('shows FP·05 when the link expires before the password is sent', async () => {
    const user = userEvent.setup();
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    mockReset.mockRejectedValue(EXPIRED);
    renderPage(TOKEN);
    await screen.findByRole('heading', { name: 'Choose a new password' });

    await choosePassword(user);
    await user.click(updateButton());

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link has expired' }),
    ).toBeVisible();
  });

  it('puts the API password message under the field and clears it on edit', async () => {
    const user = userEvent.setup();
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    mockReset.mockRejectedValue(
      apiError(400, 'validation_failed', {
        detail: 'Some fields are invalid',
        errors: [{ field: 'password', message: 'Choose a password you have not used before' }],
      }),
    );
    renderPage(TOKEN);
    await screen.findByRole('heading', { name: 'Choose a new password' });

    await choosePassword(user);
    await user.click(updateButton());

    expect(await screen.findByText('Choose a password you have not used before')).toBeVisible();
    expect(screen.queryByText('Some fields are invalid')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('New password', { exact: true }), '3');
    expect(
      screen.queryByText('Choose a password you have not used before'),
    ).not.toBeInTheDocument();
  });

  it('shows friendly text when the update fails for another reason', async () => {
    const user = userEvent.setup();
    mockCheck.mockResolvedValue({ email: 'test@example.com' });
    mockReset.mockRejectedValue(new TypeError('Failed to fetch'));
    renderPage(TOKEN);
    await screen.findByRole('heading', { name: 'Choose a new password' });

    await choosePassword(user);
    await user.click(updateButton());

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
  });
});
