import { screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { getAccessToken, setAccessToken } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { login, requestSignInLink } from '../api';
import { apiError, SESSION } from '../test-data';
import { LoginForm } from './LoginForm';
import { LoginProvider } from './LoginProvider';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('../api', () => ({ login: jest.fn(), requestSignInLink: jest.fn() }));

const mockLogin = jest.mocked(login);
const mockRequestSignInLink = jest.mocked(requestSignInLink);

function renderForm() {
  return renderWithClient(
    <LoginProvider>
      <LoginForm />
    </LoginProvider>,
  );
}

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
    window.history.pushState({}, '', '/');
    mockLogin.mockReset();
    mockRequestSignInLink.mockReset();
    setAccessToken(null);
  });

  it('asks for both fields on an empty submit, focuses the email and calls nothing', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(passwordField()).toHaveAccessibleDescription('Enter your password.');
    expect(emailField()).toHaveFocus();
    expect(mockLogin).not.toHaveBeenCalled();
    expect(passwordField()).toHaveAttribute('placeholder', 'Password');
  });

  it('explains an invalid email and focuses the password when only it is missing', async () => {
    const user = userEvent.setup();
    renderForm();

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
    renderForm();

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

  it('goes back to the page that asked for sign-in', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/login?next=%2Fenroll%2Fcohort');
    mockLogin.mockResolvedValue(SESSION);
    renderForm();

    await logIn(user);

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/enroll/cohort'));
  });

  it('sends the remember-me choice', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue(SESSION);
    renderForm();
    const rememberMe = screen.getByRole('checkbox', { name: 'Keep me logged in' });

    expect(rememberMe).toBeChecked();
    await user.click(rememberMe);
    await logIn(user);

    expect(mockLogin.mock.calls[0]?.[0]).toMatchObject({ rememberMe: false });
  });

  it('is busy while logging in', async () => {
    const user = userEvent.setup();
    mockLogin.mockReturnValue(new Promise(() => {}));
    renderForm();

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
    renderForm();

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
    renderForm();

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
    renderForm();

    await logIn(user);

    expect(await screen.findByText('Enter a valid email address')).toBeVisible();
    expect(emailField()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('Some fields are invalid')).not.toBeInTheDocument();
  });

  it('shows friendly text, not the raw error, when the network fails', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(new TypeError('Failed to fetch'));
    renderForm();

    await logIn(user);

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
  });

  it('checks only the email for a sign-in link and drops errors about the password', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValue(apiError(401, 'invalid_password', { detail: 'Wrong password' }));
    mockRequestSignInLink.mockReturnValue(new Promise(() => {}));
    renderForm();
    const sendLink = screen.getByRole('button', { name: 'Email me a sign-in link' });

    await user.click(sendLink);
    expect(emailField()).toHaveAccessibleDescription('Enter your email address.');
    expect(emailField()).toHaveFocus();
    expect(mockRequestSignInLink).not.toHaveBeenCalled();

    await logIn(user);
    expect(await screen.findByText('Wrong password')).toBeVisible();

    await user.click(sendLink);
    expect(screen.queryByText('Wrong password')).not.toBeInTheDocument();
    expect(passwordField()).not.toHaveAttribute('aria-invalid');
    expect(mockRequestSignInLink.mock.calls[0]?.[0]).toEqual({
      email: 'test@example.com',
      rememberMe: true,
    });
    expect(await screen.findByText('Sending…')).toBeInTheDocument();
  });

  it('emails a sign-in link, says so and goes to the check-your-inbox page', async () => {
    const user = userEvent.setup();
    mockRequestSignInLink.mockResolvedValue({
      email: 'test@example.com',
      expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      resendAvailableAt: new Date(Date.now() + 45_000).toISOString(),
    });
    renderForm();

    await user.type(emailField(), 'test@example.com');
    await user.click(screen.getByRole('button', { name: 'Email me a sign-in link' }));

    expect(await screen.findByText('Sign-in link sent')).toBeVisible();
    expect(
      screen.getByText('Check t•••@example.com. The link expires in 15 minutes.'),
    ).toBeVisible();
    expect(mockPush).toHaveBeenCalledWith('/login/link-sent');
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('shows LI·03 when a sign-in link is asked for an unknown email', async () => {
    const user = userEvent.setup();
    mockRequestSignInLink.mockRejectedValue(
      apiError(404, 'account_not_found', {
        detail: "We couldn't find that account",
        maskedEmail: 'n•••@example.com',
      }),
    );
    renderForm();

    await user.type(emailField(), 'nobody@example.com');
    await user.click(screen.getByRole('button', { name: 'Email me a sign-in link' }));

    expect(await screen.findByText("We couldn't find that account")).toBeVisible();
    expect(screen.getByRole('link', { name: 'Create an account' })).toBeVisible();
    expect(mockPush).not.toHaveBeenCalled();

    // Fixing the email answers the error.
    await user.type(emailField(), 'x');
    expect(screen.queryByText("We couldn't find that account")).not.toBeInTheDocument();
  });

  it('links to the forgot password page', () => {
    renderForm();

    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
  });
});
