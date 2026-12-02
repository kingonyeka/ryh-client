import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { getAccessToken, setAccessToken } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { login } from '../api';
import { apiError, SESSION } from '../test-data';
import { LoginForm } from './LoginForm';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('../api', () => ({ login: jest.fn() }));

const mockLogin = jest.mocked(login);

function emailField() {
  return screen.getByLabelText('Email address');
}

function passwordField() {
  return screen.getByLabelText('Password', { exact: true });
}

async function logIn(user: UserEvent, email = 'test@example.com', password = 'Password12') {
  await user.type(emailField(), email);
  await user.type(passwordField(), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

function errorBox(title: string) {
  return screen.getAllByRole('alert').find((alert) => alert.textContent?.includes(title));
}

describe('LoginForm', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockLogin.mockReset();
    setAccessToken(null);
  });

  it('asks for both fields on an empty submit, focuses the email and calls nothing', async () => {
    const user = userEvent.setup();
    renderWithClient(<LoginForm />);

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(passwordField()).toHaveAccessibleDescription('Enter your password.');
    expect(emailField()).toHaveFocus();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('explains an invalid email and focuses the password when only it is missing', async () => {
    const user = userEvent.setup();
    renderWithClient(<LoginForm />);

    await user.type(emailField(), 'test@');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(emailField()).toHaveAccessibleDescription(
      'Enter a valid email address, like name@example.com.',
    );

    await user.clear(emailField());
    await user.type(emailField(), 'test@example.com');
    expect(emailField()).not.toHaveAttribute('aria-invalid');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(passwordField()).toHaveFocus();
  });

  it('logs in, starts the session, welcomes the member back and goes home', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue(SESSION);
    renderWithClient(<LoginForm />);

    await logIn(user);

    expect(mockLogin.mock.calls[0]?.[0]).toEqual({
      email: 'test@example.com',
      password: 'Password12',
      rememberMe: true,
    });
    expect(await screen.findByText('Welcome back, Jane')).toBeVisible();
    expect(screen.getByText("You're logged in.")).toBeVisible();
    expect(mockPush).toHaveBeenCalledWith('/home');
    expect(getAccessToken()).toBe(SESSION.accessToken);
  });

  it('sends the remember-me choice', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue(SESSION);
    renderWithClient(<LoginForm />);
    const rememberMe = screen.getByRole('checkbox', { name: 'Keep me logged in' });

    expect(rememberMe).toBeChecked();
    await user.click(rememberMe);
    await logIn(user);

    expect(mockLogin.mock.calls[0]?.[0]).toMatchObject({ rememberMe: false });
  });

  it('is busy while logging in', async () => {
    const user = userEvent.setup();
    mockLogin.mockReturnValue(new Promise(() => {}));
    renderWithClient(<LoginForm />);

    await logIn(user);

    expect(await screen.findByText('Logging in…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeDisabled();
  });

  it('shows LI·02 for a wrong password and clears it when the password is edited', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(
      apiError(401, 'invalid_password', {
        detail: "That password doesn't match",
        attemptsRemaining: 2,
      }),
    );
    renderWithClient(<LoginForm />);

    await logIn(user);

    expect(await screen.findByText("That password doesn't match")).toBeVisible();
    expect(errorBox("That password doesn't match")).toHaveTextContent(
      '2 tries left before we pause log-in for 15 minutes.',
    );
    expect(passwordField()).toHaveAccessibleDescription('Incorrect password.');
    expect(screen.queryByText(/No password needed/)).not.toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();

    await user.type(passwordField(), '3');

    expect(screen.queryByText("That password doesn't match")).not.toBeInTheDocument();
    expect(passwordField()).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText(/No password needed/)).toBeVisible();
  });

  it('shows LI·03 with the masked email and a way to create an account', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(
      apiError(404, 'account_not_found', {
        detail: "We couldn't find that account",
        maskedEmail: 't•••@example.com',
      }),
    );
    renderWithClient(<LoginForm />);

    await logIn(user);

    expect(await screen.findByText("We couldn't find that account")).toBeVisible();
    expect(errorBox("We couldn't find that account")).toHaveTextContent(
      'No account uses t•••@example.com.',
    );
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    );
  });

  it('puts the API field messages under the fields instead of a box', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(
      apiError(400, 'validation_failed', {
        detail: 'Some fields are invalid',
        errors: [{ field: 'email', message: 'Enter a valid email address' }],
      }),
    );
    renderWithClient(<LoginForm />);

    await logIn(user);

    expect(await screen.findByText('Enter a valid email address')).toBeVisible();
    expect(emailField()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('Some fields are invalid')).not.toBeInTheDocument();
  });

  it('shows friendly text, not the raw error, when the network fails', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<LoginForm />);

    await logIn(user);

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
  });

  it('checks only the email for a sign-in link and drops errors about the password', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(apiError(401, 'invalid_password', { detail: 'Wrong password' }));
    renderWithClient(<LoginForm />);
    const sendLink = screen.getByRole('button', { name: 'Email me a sign-in link' });

    await user.click(sendLink);
    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(emailField()).toHaveFocus();

    await logIn(user);
    expect(await screen.findByText('Wrong password')).toBeVisible();

    await user.click(sendLink);
    expect(screen.queryByText('Wrong password')).not.toBeInTheDocument();
    expect(passwordField()).not.toHaveAttribute('aria-invalid');
    expect(mockLogin).toHaveBeenCalledTimes(1);
  });

  it('links to the forgot password page', () => {
    renderWithClient(<LoginForm />);

    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
  });
});
