import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { requestPasswordReset } from '@/features/auth/api';
import { ApiError } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, type Account } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { changePassword } from '../api';
import { SecuritySettings } from './SecuritySettings';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(() => new Promise(() => {})),
}));
jest.mock('../api', () => ({ changePassword: jest.fn() }));
jest.mock('@/features/auth/api', () => ({ requestPasswordReset: jest.fn() }));

const mockChangePassword = jest.mocked(changePassword);
const mockRequestPasswordReset = jest.mocked(requestPasswordReset);

const CURRENT = 'Reclaim2026';
const NEW = 'Fresh2026Start';
const DAY_MS = 24 * 60 * 60 * 1000;
const CHANGED_AT = '2026-12-03T10:00:00.000Z';

type User = ReturnType<typeof userEvent.setup>;

function renderSecurity(account: Account | undefined = TEST_ACCOUNT) {
  const view = renderWithClient(<SecuritySettings />);
  if (account) view.queryClient.setQueryData(ACCOUNT_QUERY_KEY, account);
  return view;
}

const field = (label: string) => screen.getByLabelText(label);
const updateButton = () => screen.getByRole('button', { name: 'Update password' });

async function fillForm(user: User, { current = CURRENT, next = NEW, confirm = NEW } = {}) {
  await screen.findByRole('heading', { name: 'Change password' });
  if (current) await user.type(field('Current password'), current);
  if (next) await user.type(field('New password'), next);
  if (confirm) await user.type(field('Confirm new password'), confirm);
}

describe('SecuritySettings', () => {
  beforeEach(() => jest.resetAllMocks());

  it('shows when the password was last changed', async () => {
    renderSecurity({
      ...TEST_ACCOUNT,
      passwordChangedAt: new Date(Date.now() - 95 * DAY_MS).toISOString(),
    });

    expect(await screen.findByRole('heading', { name: 'Change password' })).toBeVisible();
    expect(screen.getByText('Last changed 3 months ago')).toBeVisible();
  });

  it('shows nothing until the account has loaded', () => {
    renderSecurity(undefined);
    expect(screen.queryByRole('heading', { name: 'Change password' })).not.toBeInTheDocument();
  });

  it('enables "Update password" only once every field is filled, valid and matching', async () => {
    const user = userEvent.setup();
    renderSecurity();
    await screen.findByRole('heading', { name: 'Change password' });
    expect(updateButton()).toBeDisabled();

    await fillForm(user, { current: '', confirm: 'Fresh2026' });
    await user.tab();
    expect(field('Confirm new password')).toHaveAccessibleDescription("Passwords don't match.");
    expect(updateButton()).toBeDisabled();

    await user.type(field('Confirm new password'), 'Start');
    expect(screen.getByText('Passwords match')).toBeVisible();
    expect(updateButton()).toBeDisabled();

    await user.type(field('Current password'), CURRENT);
    expect(updateButton()).toBeEnabled();
  });

  it("won't accept a new password that contains the email", async () => {
    const user = userEvent.setup();
    renderSecurity();
    const withEmail = 'Xtest@example.com1';

    await fillForm(user, { next: withEmail, confirm: withEmail });

    expect(screen.getByText('Not your email', { exact: false })).toHaveTextContent('(not met)');
    expect(updateButton()).toBeDisabled();
  });

  it('updates the password, says so, clears the form and updates "last changed"', async () => {
    const user = userEvent.setup();
    mockChangePassword.mockResolvedValue({
      passwordUpdated: true,
      passwordChangedAt: CHANGED_AT,
      otherDevicesSignedOut: 2,
    });
    const { queryClient } = renderSecurity();

    await fillForm(user);
    await user.click(updateButton());

    expect(mockChangePassword.mock.calls[0]?.[0]).toEqual({
      currentPassword: CURRENT,
      newPassword: NEW,
    });
    expect(await screen.findByText('Password updated')).toBeVisible();
    expect(
      screen.getByText('Other devices were signed out. We emailed you a confirmation.'),
    ).toBeVisible();
    for (const label of ['Current password', 'New password', 'Confirm new password']) {
      expect(field(label)).toHaveValue('');
    }
    expect(queryClient.getQueryData<Account>(ACCOUNT_QUERY_KEY)?.passwordChangedAt).toBe(
      CHANGED_AT,
    );
  });

  it.each([
    ['current_password_invalid', 'Current password', "That isn't your current password."],
    ['current_password_required', 'Current password', 'Enter your current password.'],
    ['password_unchanged', 'New password', 'Choose a password different from your current one.'],
    ['password_contains_email', 'New password', "Don't use your email in your password."],
  ])('puts %s under "%s" and focuses it', async (code, label, message) => {
    const user = userEvent.setup();
    mockChangePassword.mockRejectedValue(new ApiError(400, { code }));
    renderSecurity();

    await fillForm(user);
    await user.click(updateButton());

    await waitFor(() => expect(field(label)).toHaveFocus());
    expect(field(label)).toHaveAccessibleDescription(expect.stringContaining(message));
    expect(field(label)).toBeInvalid();

    // Editing answers the error.
    await user.type(field(label), 'x');
    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });

  it("puts the API's own rule check under the new password", async () => {
    const user = userEvent.setup();
    mockChangePassword.mockRejectedValue(
      new ApiError(400, {
        code: 'validation_failed',
        errors: [{ field: 'newPassword', message: 'Use 128 characters or fewer.' }],
      }),
    );
    renderSecurity();

    await fillForm(user);
    await user.click(updateButton());

    expect(await screen.findByText('Use 128 characters or fewer.')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([
    [
      new ApiError(429, { code: 'rate_limited', retryAfterSeconds: 30 }),
      'Too many attemptsPlease wait 30 seconds and try again.',
    ],
    [new TypeError('Failed to fetch'), "We couldn't update your password"],
  ])('explains other failures (%p) in an alert', async (error, message) => {
    const user = userEvent.setup();
    mockChangePassword.mockRejectedValue(error);
    renderSecurity();

    await fillForm(user);
    await user.click(updateButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('lets a Google or Apple account set a password without a current one', async () => {
    const user = userEvent.setup();
    mockChangePassword.mockResolvedValue({
      passwordUpdated: true,
      passwordChangedAt: CHANGED_AT,
      otherDevicesSignedOut: 0,
    });
    const { queryClient } = renderSecurity({
      ...TEST_ACCOUNT,
      hasPassword: false,
      passwordChangedAt: null,
    });
    await screen.findByRole('heading', { name: 'Change password' });

    expect(screen.queryByLabelText('Current password')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Forgot it?' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Last changed/)).not.toBeInTheDocument();

    await fillForm(user, { current: '' });
    await user.click(updateButton());

    expect(mockChangePassword.mock.calls[0]?.[0]).toEqual({ newPassword: NEW });
    await waitFor(() =>
      expect(queryClient.getQueryData<Account>(ACCOUNT_QUERY_KEY)).toMatchObject({
        hasPassword: true,
        passwordChangedAt: CHANGED_AT,
      }),
    );
  });

  describe('Forgot it?', () => {
    async function clickForgot(user: User) {
      renderSecurity();
      await user.click(await screen.findByRole('button', { name: 'Forgot it?' }));
    }

    it('emails a reset link and says where it went', async () => {
      const user = userEvent.setup();
      mockRequestPasswordReset.mockResolvedValue({
        email: TEST_ACCOUNT.email,
        resendAvailableAt: CHANGED_AT,
      });

      await clickForgot(user);

      expect(mockRequestPasswordReset.mock.calls[0]?.[0]).toEqual({ email: 'test@example.com' });
      expect(await screen.findByText('Check your email')).toBeVisible();
      expect(screen.getByText('We sent a reset link to t•••@example.com.')).toBeVisible();
    });

    it.each([
      [
        new ApiError(429, { code: 'resend_too_soon', retryAfterSeconds: 45 }),
        'We just sent you a link',
        'You can ask for another in 45 seconds.',
      ],
      [
        new ApiError(429, { code: 'rate_limited' }),
        'Too many attempts',
        'Please wait a moment and try again.',
      ],
      [
        new TypeError('Failed to fetch'),
        "We couldn't send the email",
        'Please check your connection and try again.',
      ],
    ])('explains a failure (%p) in a toast', async (error, title, description) => {
      const user = userEvent.setup();
      mockRequestPasswordReset.mockRejectedValue(error);

      await clickForgot(user);

      expect(await screen.findByText(title)).toBeVisible();
      expect(screen.getByText(description)).toBeVisible();
    });
  });
});
