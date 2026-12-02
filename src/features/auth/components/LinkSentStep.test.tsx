import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMemo, useState } from 'react';

import { renderWithClient } from '@/test/render';

import { requestSignInLink } from '../api';
import { apiError } from '../test-data';
import type { LoginState } from '../types';
import { LinkSentStep } from './LinkSentStep';
import { LoginContext } from './LoginProvider';

jest.mock('next/navigation', () => ({ redirect: jest.fn() }));
jest.mock('../api', () => ({ requestSignInLink: jest.fn() }));

const mockRequestSignInLink = jest.mocked(requestSignInLink);

const NOW = Date.parse('2026-12-01T10:00:00.000Z');
const SENT: LoginState = {
  email: 'test@example.com',
  rememberMe: true,
  expiresAt: '2026-12-01T10:15:00.000Z',
  resendAvailableAt: '2026-12-01T10:00:45.000Z',
};

function Harness({ initial }: { initial: LoginState }) {
  const [state, setState] = useState(initial);
  const value = useMemo(
    () => ({ state, update: (patch: LoginState) => setState((s) => ({ ...s, ...patch })) }),
    [state],
  );
  return (
    <LoginContext value={value}>
      <LinkSentStep />
    </LoginContext>
  );
}

// Each tick schedules the next one after React re-renders, so advance one second per act().
function advanceSeconds(seconds: number) {
  for (let second = 0; second < seconds; second += 1) {
    act(() => jest.advanceTimersByTime(1000));
  }
}

function resendButton() {
  return screen.getByRole('button', { name: 'Resend link' });
}

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  renderWithClient(<Harness initial={SENT} />);
  return user;
}

describe('LinkSentStep', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW });
    mockRequestSignInLink.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows where the link went and waits until the server allows a resend', () => {
    setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible();
    expect(screen.getByText('test@example.com')).toBeVisible();
    expect(screen.getByText('It works once and expires in 15 minutes.')).toBeVisible();
    expect(resendButton()).toBeDisabled();
    expect(screen.getByText("Didn't get it? Check spam, or resend in 0:45.")).toBeVisible();

    advanceSeconds(45);

    expect(resendButton()).toBeEnabled();
    expect(screen.getByText("Didn't get it? Check spam, or resend the link.")).toBeVisible();
  });

  it('resends with the same email and remember-me choice, then waits again', async () => {
    const user = setup();
    mockRequestSignInLink.mockResolvedValue({
      email: 'test@example.com',
      expiresAt: '2026-12-01T10:15:45.000Z',
      resendAvailableAt: '2026-12-01T10:01:30.000Z',
    });
    advanceSeconds(45);

    await user.click(resendButton());

    expect(mockRequestSignInLink.mock.calls[0]?.[0]).toEqual({
      email: 'test@example.com',
      rememberMe: true,
    });
    expect(
      await screen.findByText('Check t•••@example.com. The link expires in 15 minutes.'),
    ).toBeVisible();
    // The countdown restarts from the new resendAvailableAt once the state updates.
    expect(await screen.findByText("Didn't get it? Check spam, or resend in 0:45.")).toBeVisible();
    expect(resendButton()).toBeDisabled();
  });

  it('restarts the countdown from the server when a resend comes too soon', async () => {
    const user = setup();
    mockRequestSignInLink.mockRejectedValue(
      apiError(429, 'resend_too_soon', { detail: 'Please wait', retryAfterSeconds: 20 }),
    );
    advanceSeconds(45);

    await user.click(resendButton());

    expect(await screen.findByText("Didn't get it? Check spam, or resend in 0:20.")).toBeVisible();
    expect(screen.queryByText('Please wait')).not.toBeInTheDocument();
  });

  it('shows friendly text when a resend fails for another reason', async () => {
    const user = setup();
    mockRequestSignInLink.mockRejectedValue(new TypeError('Failed to fetch'));
    advanceSeconds(45);

    await user.click(resendButton());

    expect(await screen.findByText('Something went wrong')).toBeVisible();
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
    expect(resendButton()).toBeEnabled();
  });

  it('falls back to the usual 45-second wait when the server gives no time', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockRequestSignInLink.mockRejectedValue(
      apiError(429, 'resend_too_soon', { detail: 'Please wait' }),
    );
    renderWithClient(
      <Harness
        initial={{ email: 'test@example.com', resendAvailableAt: 'not a date', expiresAt: '' }}
      />,
    );
    expect(screen.getByText("Didn't get it? Check spam, or resend in 0:45.")).toBeVisible();
    advanceSeconds(45);

    await user.click(resendButton());

    // No remember-me choice was carried over, so the link doesn't keep the member logged in.
    expect(mockRequestSignInLink.mock.calls[0]?.[0]).toEqual({
      email: 'test@example.com',
      rememberMe: false,
    });
    expect(await screen.findByText("Didn't get it? Check spam, or resend in 0:45.")).toBeVisible();
  });

  it('links back to log in with a password', () => {
    setup();

    expect(screen.getByRole('link', { name: 'Use my password instead' })).toHaveAttribute(
      'href',
      '/login',
    );
  });
});
