import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { requestPasswordReset } from '../api';
import { apiError } from '../test-data';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { LoginProvider } from './LoginProvider';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('../api', () => ({ requestPasswordReset: jest.fn() }));

const mockRequestPasswordReset = jest.mocked(requestPasswordReset);

function renderForm() {
  return renderWithClient(
    <LoginProvider>
      <ForgotPasswordForm />
    </LoginProvider>,
  );
}

function emailField() {
  return screen.getByLabelText('Email address');
}

function submitButton() {
  return screen.getByRole('button', { name: 'Email me a reset link' });
}

describe('ForgotPasswordForm', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockRequestPasswordReset.mockReset();
  });

  it('asks for an email, then a valid one, before sending anything', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(submitButton());
    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(emailField()).toHaveFocus();

    await user.type(emailField(), 'test@');
    await user.click(submitButton());
    expect(emailField()).toHaveAccessibleDescription(
      'Enter a valid email address, like name@example.com.',
    );
    expect(mockRequestPasswordReset).not.toHaveBeenCalled();
  });

  it('sends the reset link and goes to check-your-inbox', async () => {
    const user = userEvent.setup();
    mockRequestPasswordReset.mockResolvedValue({
      email: 'test@example.com',
      resendAvailableAt: '2026-12-01T10:00:45.000Z',
    });
    renderForm();

    await user.type(emailField(), ' test@example.com ');
    await user.click(submitButton());

    expect(mockRequestPasswordReset.mock.calls[0]?.[0]).toEqual({ email: 'test@example.com' });
    expect(mockPush).toHaveBeenCalledWith('/forgot-password/sent');
  });

  it('is busy while sending', async () => {
    const user = userEvent.setup();
    mockRequestPasswordReset.mockReturnValue(new Promise(() => {}));
    renderForm();

    await user.type(emailField(), 'test@example.com');
    await user.click(submitButton());

    expect(await screen.findByText('Sending…')).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();
  });

  it('puts the API field message under the field and clears it on edit', async () => {
    const user = userEvent.setup();
    mockRequestPasswordReset.mockRejectedValue(
      apiError(400, 'validation_failed', {
        detail: 'Some fields are invalid',
        errors: [{ field: 'email', message: 'Enter a valid email address' }],
      }),
    );
    renderForm();

    await user.type(emailField(), 'test@example.com');
    await user.click(submitButton());

    expect(await screen.findByText('Enter a valid email address')).toBeVisible();
    expect(screen.queryByText('Some fields are invalid')).not.toBeInTheDocument();

    await user.type(emailField(), 'x');
    expect(emailField()).not.toHaveAttribute('aria-invalid');
  });

  it('shows friendly text, not the raw error, when the network fails', async () => {
    const user = userEvent.setup();
    mockRequestPasswordReset.mockRejectedValue(new TypeError('Failed to fetch'));
    renderForm();

    await user.type(emailField(), 'test@example.com');
    await user.click(submitButton());

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('links back to log in', () => {
    renderForm();

    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute('href', '/login');
  });
});
