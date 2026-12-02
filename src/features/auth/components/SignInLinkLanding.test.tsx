import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getAccessToken, setAccessToken } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { requestSignInLink, verifySignInLink } from '../api';
import { apiError, SESSION } from '../test-data';
import { LoginProvider } from './LoginProvider';
import { SignInLinkLanding } from './SignInLinkLanding';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));
jest.mock('../api', () => ({
  verifySignInLink: jest.fn(),
  requestSignInLink: jest.fn(),
}));

const mockVerify = jest.mocked(verifySignInLink);
const mockRequestLink = jest.mocked(requestSignInLink);

const TOKEN = 'link-token';
const LINK_EXPIRED = apiError(400, 'link_invalid_or_expired', {
  detail: 'This sign-in link has expired or was already used',
});

function renderPage(token: string | undefined) {
  return renderWithClient(
    <LoginProvider>
      <SignInLinkLanding token={token} />
    </LoginProvider>,
  );
}

function findExpiredHeading() {
  return screen.findByRole('heading', { level: 1, name: 'This sign-in link has expired' });
}

function emailField() {
  return screen.getByLabelText('Email address');
}

function newLinkButton() {
  return screen.getByRole('button', { name: 'Email me a new link' });
}

describe('SignInLinkLanding', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockVerify.mockReset();
    mockRequestLink.mockReset();
    setAccessToken(null);
  });

  it('signs in with the link, welcomes the member back and goes home', async () => {
    mockVerify.mockResolvedValue(SESSION);
    renderPage(TOKEN);

    expect(screen.getByRole('heading', { level: 1, name: 'Signing you in' })).toBeVisible();
    expect(screen.getByText('Checking your link…')).toHaveAttribute('role', 'status');

    expect(await screen.findByText('Welcome back, Jane')).toBeVisible();
    expect(screen.getByText("You're logged in.")).toBeVisible();
    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith('/home');
    expect(mockVerify).toHaveBeenCalledTimes(1);
    expect(mockVerify).toHaveBeenCalledWith(TOKEN);
    expect(getAccessToken()).toBe(SESSION.accessToken);
  });

  it('offers a new link when there is no token, without asking the API', async () => {
    renderPage(undefined);

    expect(await findExpiredHeading()).toBeVisible();
    expect(
      screen.getByText('Sign-in links work once and last 15 minutes. Send yourself a new one.'),
    ).toBeVisible();
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it('sends a new link when the old one has expired, then shows "Check your inbox"', async () => {
    const user = userEvent.setup();
    mockVerify.mockRejectedValue(LINK_EXPIRED);
    mockRequestLink.mockResolvedValue({
      email: 'test@example.com',
      expiresAt: '2026-12-01T10:15:00.000Z',
      resendAvailableAt: '2026-12-01T10:00:45.000Z',
    });
    renderPage(TOKEN);

    expect(await findExpiredHeading()).toBeVisible();
    expect(getAccessToken()).toBeNull();

    await user.click(screen.getByRole('checkbox', { name: 'Keep me logged in' }));
    await user.type(emailField(), 'test@example.com');
    await user.click(newLinkButton());

    expect(mockRequestLink.mock.calls[0]?.[0]).toEqual({
      email: 'test@example.com',
      rememberMe: false,
    });
    expect(await screen.findByText('Sign-in link sent')).toBeVisible();
    expect(mockPush).toHaveBeenCalledWith('/login/link-sent');
  });

  it('checks the email before asking for a new link', async () => {
    const user = userEvent.setup();
    renderPage(undefined);
    await findExpiredHeading();

    await user.click(newLinkButton());

    expect(emailField()).toHaveFocus();
    expect(emailField()).toHaveAttribute('aria-invalid', 'true');
    expect(mockRequestLink).not.toHaveBeenCalled();
  });

  it('explains when the new link cannot be sent, and clears that once the email changes', async () => {
    const user = userEvent.setup();
    mockRequestLink.mockRejectedValue(
      apiError(404, 'account_not_found', {
        detail: "We couldn't find that account",
        maskedEmail: 't•••@example.com',
      }),
    );
    renderPage(undefined);
    await findExpiredHeading();

    await user.type(emailField(), 'test@example.com');
    await user.click(newLinkButton());

    expect(await screen.findByText("We couldn't find that account")).toBeVisible();
    await user.type(emailField(), 'x');
    expect(screen.queryByText("We couldn't find that account")).not.toBeInTheDocument();
  });

  it('shows the API message under the email when it rejects the address', async () => {
    const user = userEvent.setup();
    mockRequestLink.mockRejectedValue(
      apiError(400, 'validation_failed', {
        detail: 'Some fields are invalid',
        errors: [{ field: 'email', message: 'Enter a valid email address' }],
      }),
    );
    renderPage(undefined);
    await findExpiredHeading();

    await user.type(emailField(), 'test@example.com');
    await user.click(newLinkButton());

    expect(await screen.findByText('Enter a valid email address')).toBeVisible();
    expect(screen.queryByText('Some fields are invalid')).not.toBeInTheDocument();
  });

  it('offers to try again when the link could not be checked', async () => {
    const user = userEvent.setup();
    mockVerify.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValue(SESSION);
    renderPage(TOKEN);

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Welcome back, Jane')).toBeVisible();
    expect(mockReplace).toHaveBeenCalledWith('/home');
    expect(mockVerify).toHaveBeenCalledTimes(2);
  });
});
