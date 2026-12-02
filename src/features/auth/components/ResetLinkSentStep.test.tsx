import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { redirect } from 'next/navigation';
import { useMemo, useState } from 'react';

import { renderWithClient } from '@/test/render';

import { requestPasswordReset } from '../api';
import { apiError } from '../test-data';
import type { LoginState } from '../types';
import { LoginContext } from './LoginProvider';
import { ResetLinkSentStep } from './ResetLinkSentStep';

jest.mock('next/navigation', () => ({ redirect: jest.fn() }));
jest.mock('../api', () => ({ requestPasswordReset: jest.fn() }));

const mockRedirect = jest.mocked(redirect);
const mockRequestPasswordReset = jest.mocked(requestPasswordReset);

const NOW = Date.parse('2026-12-01T10:00:00.000Z');
const SENT: LoginState = {
  resetEmail: 'test@example.com',
  resetResendAvailableAt: '2026-12-01T10:00:45.000Z',
};

function Harness({ initial }: { initial: LoginState }) {
  const [state, setState] = useState(initial);
  const value = useMemo(
    () => ({ state, update: (patch: LoginState) => setState((s) => ({ ...s, ...patch })) }),
    [state],
  );
  return (
    <LoginContext value={value}>
      <ResetLinkSentStep />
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

function setup(initial: LoginState = SENT) {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  renderWithClient(<Harness initial={initial} />);
  return user;
}

describe('ResetLinkSentStep', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW });
    mockRequestPasswordReset.mockReset();
    mockRedirect.mockReset();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('says a link was sent if the account exists, without saying whether it does', () => {
    setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible();
    expect(
      screen.getByText("If an account uses this email, we've sent a reset link to:"),
    ).toBeVisible();
    expect(screen.getByText('test@example.com')).toBeVisible();
    expect(screen.getByText('Reset link sent')).toBeVisible();
    expect(screen.getByText('It expires in 30 minutes.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to log in' })).toHaveAttribute('href', '/login');
  });

  it('waits before allowing a resend, then resends to the same email and waits again', async () => {
    const user = setup();
    mockRequestPasswordReset.mockResolvedValue({
      email: 'test@example.com',
      resendAvailableAt: '2026-12-01T10:01:30.000Z',
    });
    expect(resendButton()).toBeDisabled();
    expect(screen.getByText("Didn't get it? Check spam, or resend in 0:45.")).toBeVisible();

    advanceSeconds(45);
    expect(resendButton()).toBeEnabled();
    await user.click(resendButton());

    expect(mockRequestPasswordReset.mock.calls[0]?.[0]).toEqual({ email: 'test@example.com' });
    expect(await screen.findByText("Didn't get it? Check spam, or resend in 0:45.")).toBeVisible();
    expect(resendButton()).toBeDisabled();
  });

  it('restarts the countdown when a resend comes too soon', async () => {
    const user = setup();
    mockRequestPasswordReset.mockRejectedValue(
      apiError(429, 'resend_too_soon', { detail: 'Please wait', retryAfterSeconds: 12 }),
    );
    advanceSeconds(45);

    await user.click(resendButton());

    expect(await screen.findByText("Didn't get it? Check spam, or resend in 0:12.")).toBeVisible();
    expect(screen.queryByText('Please wait')).not.toBeInTheDocument();
  });

  it('shows friendly text when a resend fails for another reason', async () => {
    const user = setup();
    mockRequestPasswordReset.mockRejectedValue(new TypeError('Failed to fetch'));
    advanceSeconds(45);

    await user.click(resendButton());

    expect(await screen.findByText('Something went wrong')).toBeVisible();
  });

  it('goes back to the form when the email from it is missing', () => {
    setup({});

    expect(mockRedirect).toHaveBeenCalledWith('/forgot-password');
  });
});
