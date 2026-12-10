import { screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { TEST_USER } from '@/test/account';
import { renderWithClient } from '@/test/render';

import {
  confirmBookingLink,
  requestSignInLink,
  resendBookingLinkCode,
  startBookingLink,
} from '../api';
import type { BookingLinkChallenge } from '../types';
import { BookingLinkScreen } from './BookingLinkScreen';

const mockPush = jest.fn();
let mockSearch = 'token=tok_valid_link_token_000000';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('../api', () => ({
  startBookingLink: jest.fn(),
  resendBookingLinkCode: jest.fn(),
  confirmBookingLink: jest.fn(),
  requestSignInLink: jest.fn(),
}));

const CHALLENGE: BookingLinkChallenge = {
  challengeId: 'c1f00000-0000-4000-8000-000000000001',
  channel: 'sms',
  destination: '+1 (•••) •••-2290',
  channels: { sms: true, email: true },
  codeExpiresAt: '2099-01-01T00:00:00.000Z',
  // Already past: "Resend code" is offered straight away.
  resendAvailableAt: '2020-01-01T00:00:00.000Z',
  firstName: 'Jane',
};
const SESSION = {
  accessToken: 'access-token',
  accessTokenExpiresAt: '2099-01-01T00:00:00.000Z',
  user: TEST_USER,
};
const mockConfirm = jest.mocked(confirmBookingLink);

async function renderLink() {
  renderWithClient(<BookingLinkScreen />);
  await screen.findByText('+1 (•••) •••-2290');
}

async function enterCode(user: UserEvent, code = '482916') {
  await user.click(screen.getByRole('textbox', { name: 'Digit 1 of 6' }));
  await user.paste(code);
}

describe('BookingLinkScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = 'token=tok_valid_link_token_000000';
    jest.mocked(startBookingLink).mockResolvedValue(CHALLENGE);
    mockConfirm.mockResolvedValue({ ...SESSION, passwordSet: false });
  });

  it('sends a code, then signs in with it and goes to the dashboard (16)', async () => {
    const user = userEvent.setup();
    renderWithClient(<BookingLinkScreen />);

    expect(screen.getByRole('status', { name: 'Sending your code' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: "Confirm it's you" })).toBeInTheDocument();
    expect(await screen.findByText(/we texted to/)).toBeInTheDocument();
    expect(startBookingLink).toHaveBeenCalledWith('tok_valid_link_token_000000');
    const confirm = screen.getByRole('button', { name: /Confirm & continue/ });
    expect(confirm).toBeDisabled();

    await enterCode(user);
    await user.click(confirm);

    expect(mockConfirm.mock.calls[0]?.[0]).toEqual({
      challengeId: CHALLENGE.challengeId,
      code: '482916',
    });
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/home'));
  });

  it('saves a password, then shows "You\'re all set" (16b → 16c)', async () => {
    const user = userEvent.setup();
    mockConfirm.mockResolvedValue({ ...SESSION, passwordSet: true });
    await renderLink();

    await enterCode(user);
    await user.click(screen.getByRole('button', { name: /Set a password/ }));
    const save = screen.getByRole('button', { name: /Save password & continue/ });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText('Password'), 'Reclaim2026');
    await user.click(save);

    expect(mockConfirm.mock.calls[0]?.[0]).toEqual({
      challengeId: CHALLENGE.challengeId,
      code: '482916',
      password: 'Reclaim2026',
    });
    expect(
      await screen.findByRole('heading', { name: "You're all set, Jane" }),
    ).toBeInTheDocument();
    expect(screen.getByText('t•••@example.com')).toBeInTheDocument();
    expect(screen.getByText('Set just now')).toBeInTheDocument();
    expect(screen.getByText('+1 (•••) •••-2290 · verified')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to my dashboard/ })).toHaveAttribute(
      'href',
      '/home',
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('skips the password when asked', async () => {
    const user = userEvent.setup();
    await renderLink();

    await enterCode(user);
    await user.click(screen.getByRole('button', { name: /Set a password/ }));
    await user.click(screen.getByRole('button', { name: "Skip for now, I'll use email links" }));

    expect(mockConfirm.mock.calls[0]?.[0]).toEqual({
      challengeId: CHALLENGE.challengeId,
      code: '482916',
    });
  });

  it('says how many tries are left after a wrong code', async () => {
    const user = userEvent.setup();
    mockConfirm.mockRejectedValue(
      new ApiError(400, { code: 'code_invalid', attemptsRemaining: 2 }),
    );
    await renderLink();

    await enterCode(user, '111111');
    await user.click(screen.getByRole('button', { name: /Confirm & continue/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That code is invalid or has expiredCheck the latest code we sent. 2 tries left.',
    );
  });

  it.each([
    ['too_many_attempts', 429, 'Too many tries'],
    ['challenge_not_found', 404, 'This sign-in has expired'],
    ['server_error', 500, "We couldn't sign you in"],
  ])('explains %s', async (code, status, title) => {
    const user = userEvent.setup();
    mockConfirm.mockRejectedValue(new ApiError(status, { code }));
    await renderLink();

    await enterCode(user);
    await user.click(screen.getByRole('button', { name: /Confirm & continue/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent(title);
  });

  it('puts a refused password under the password field', async () => {
    const user = userEvent.setup();
    mockConfirm.mockRejectedValue(new ApiError(400, { code: 'password_contains_email' }));
    await renderLink();

    await enterCode(user);
    await user.click(screen.getByRole('button', { name: /Set a password/ }));
    await user.type(screen.getByLabelText('Password'), 'Reclaim2026');
    await user.click(screen.getByRole('button', { name: /Save password/ }));

    expect(
      await screen.findByText("Don't use your email address in your password."),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('resends the code, or sends it by email instead', async () => {
    const user = userEvent.setup();
    jest
      .mocked(resendBookingLinkCode)
      .mockResolvedValueOnce(CHALLENGE)
      .mockResolvedValueOnce({ ...CHALLENGE, channel: 'email', destination: 't•••@example.com' });
    await renderLink();

    await user.click(screen.getByRole('button', { name: 'Resend code' }));
    expect(resendBookingLinkCode).toHaveBeenCalledWith(CHALLENGE.challengeId, undefined);
    expect(await screen.findByText('New code sent')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Send to email instead' }));
    expect(resendBookingLinkCode).toHaveBeenLastCalledWith(CHALLENGE.challengeId, 'email');
    expect(await screen.findByText('t•••@example.com')).toBeInTheDocument();
    expect(screen.getByText(/we emailed to/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Text me instead' })).toBeInTheDocument();
  });

  it('waits when a new code was asked for too soon', async () => {
    const user = userEvent.setup();
    jest
      .mocked(resendBookingLinkCode)
      .mockRejectedValue(new ApiError(429, { code: 'resend_too_soon', retryAfterSeconds: 25 }));
    await renderLink();

    await user.click(screen.getByRole('button', { name: 'Resend code' }));

    expect(await screen.findByText(/Resend code in 0:2\d/)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('lets people try again when the code could not be sent', async () => {
    const user = userEvent.setup();
    jest.mocked(startBookingLink).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<BookingLinkScreen />);

    expect(await screen.findByText("We couldn't send your code")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('+1 (•••) •••-2290')).toBeInTheDocument();
  });

  describe('expired link (51)', () => {
    beforeEach(() => {
      jest.mocked(startBookingLink).mockRejectedValue(new ApiError(410, { code: 'link_expired' }));
    });

    it('sends a fresh sign-in link to the email they give', async () => {
      const user = userEvent.setup();
      jest.mocked(requestSignInLink).mockResolvedValue({
        email: 'test@example.com',
        expiresAt: '2099-01-01T00:00:00.000Z',
        resendAvailableAt: '2099-01-01T00:00:00.000Z',
      });
      renderWithClient(<BookingLinkScreen />);

      expect(
        await screen.findByRole('heading', { name: 'This link has expired' }),
      ).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /Send a new link/ }));
      expect(screen.getByRole('textbox', { name: 'Your email' })).toHaveAccessibleDescription(
        /email/i,
      );

      await user.type(screen.getByRole('textbox', { name: 'Your email' }), 'test@example.com');
      await user.click(screen.getByRole('button', { name: /Send a new link/ }));

      expect(jest.mocked(requestSignInLink).mock.calls[0]?.[0]).toEqual({
        email: 'test@example.com',
        rememberMe: true,
      });
      expect(await screen.findByText('Check your inbox')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Log in with a password/ })).toHaveAttribute(
        'href',
        '/login',
      );
    });

    it('says when the link could not be sent', async () => {
      const user = userEvent.setup();
      jest.mocked(requestSignInLink).mockRejectedValue(new TypeError('Failed to fetch'));
      renderWithClient(<BookingLinkScreen />);

      await user.type(
        await screen.findByRole('textbox', { name: 'Your email' }),
        'test@example.com',
      );
      await user.click(screen.getByRole('button', { name: /Send a new link/ }));

      expect(await screen.findByRole('alert')).toBeInTheDocument();
    });
  });

  it('shows the expired screen without a token', () => {
    mockSearch = '';
    renderWithClient(<BookingLinkScreen />);

    expect(screen.getByRole('heading', { name: 'This link has expired' })).toBeInTheDocument();
    expect(startBookingLink).not.toHaveBeenCalled();
  });
});
