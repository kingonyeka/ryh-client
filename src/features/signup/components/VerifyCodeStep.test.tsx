import { act, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useEffect } from 'react';

import { renderWithClient } from '@/test/render';

import { resendCode, verifyCode } from '../api';
import { RESEND_COOLDOWN_SECONDS } from '../constants';
import { useSignup } from '../hooks/useSignup';
import { apiError, REGISTRATION } from '../test-data';
import type { SignupState } from '../types';
import { SignupProvider } from './SignupProvider';
import { VerifyCodeStep } from './VerifyCodeStep';

const mockPush = jest.fn();
const mockRedirect = jest.fn((path: string) => {
  throw new Error(`NEXT_REDIRECT ${path}`);
});

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  redirect: (path: string) => mockRedirect(path),
}));

jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  verifyCode: jest.fn(),
  resendCode: jest.fn(),
}));

const mockVerifyCode = jest.mocked(verifyCode);
const mockResendCode = jest.mocked(resendCode);

const SEED: SignupState = {
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '+1 555 014 2290',
  registrationId: 'reg-1',
};

let latestState: SignupState = {};
let seed: SignupState = SEED;

// Puts step 1's data in context, like arriving from /signup, then shows the step.
function ArrivedFromDetails() {
  const { state, update } = useSignup();
  useEffect(() => update(seed), [update]);
  useEffect(() => {
    latestState = state;
  }, [state]);
  return state.registrationId ? <VerifyCodeStep /> : null;
}

async function renderStep() {
  renderWithClient(
    <SignupProvider>
      <ArrivedFromDetails />
    </SignupProvider>,
  );
  await screen.findByRole('heading', { level: 1 });
}

function verifyButton() {
  return screen.getByRole('button', { name: 'Verify & continue' });
}

async function enterCode(user: UserEvent, code: string) {
  await user.click(screen.getByRole('textbox', { name: 'Digit 1 of 6' }));
  await user.paste(code);
}

describe('VerifyCodeStep', () => {
  afterEach(() => {
    seed = SEED;
  });

  it('says the code went by email and text when the API sent both', async () => {
    seed = { ...SEED, sentTo: ['email', 'sms'] };
    await renderStep();

    expect(screen.getByText('We sent a 6-digit code to your email and phone')).toBeVisible();
    expect(screen.getByText(/^Texts can take a minute\./)).toBeVisible();
  });

  it('says email only, and leaves out texts, when there was no phone', async () => {
    seed = { ...SEED, phone: '', sentTo: ['email'] };
    await renderStep();

    expect(screen.getByText('We sent a 6-digit code to your email')).toBeVisible();
    expect(screen.getByText('Check your spam folder for the email.')).toBeVisible();
    expect(screen.queryByText(/Texts can take a minute/)).not.toBeInTheDocument();
  });

  beforeEach(() => {
    mockPush.mockReset();
    mockRedirect.mockClear();
    mockVerifyCode.mockReset();
    mockResendCode.mockReset();
    latestState = {};
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('sends the user back to step 1 when there are no details (refresh or direct visit)', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      renderWithClient(
        <SignupProvider>
          <VerifyCodeStep />
        </SignupProvider>,
      ),
    ).toThrow('NEXT_REDIRECT /signup');

    jest.mocked(console.error).mockRestore();
  });

  it('shows where the code went and only enables Verify once all 6 digits are in', async () => {
    const user = userEvent.setup();
    await renderStep();

    expect(screen.getByRole('heading', { name: 'Enter your code' })).toBeVisible();
    expect(screen.getByText('test@example.com')).toBeVisible();
    expect(verifyButton()).toBeDisabled();

    await enterCode(user, '48291');
    expect(verifyButton()).toBeDisabled();

    await user.keyboard('6');
    expect(verifyButton()).toBeEnabled();
  });

  it('saves the verification and moves on to the password step', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockResolvedValue({
      registrationToken: 'reg-token-1',
      expiresAt: '2026-12-01T10:30:00.000Z',
    });
    await renderStep();

    await enterCode(user, '482916');
    await user.click(verifyButton());

    expect(mockVerifyCode).toHaveBeenCalledWith(
      { registrationId: 'reg-1', code: '482916' },
      expect.anything(),
    );
    expect(mockPush).toHaveBeenCalledWith('/signup/password');
    expect(latestState.registrationToken).toBe('reg-token-1');
  });

  it('says "Verifying…" while the code is checked', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockReturnValue(new Promise(() => {}));
    await renderStep();

    await enterCode(user, '482916');
    await user.click(verifyButton());

    expect(await screen.findByText('Verifying…')).toBeInTheDocument();
    expect(verifyButton()).toBeDisabled();
  });

  it('shows the "try again" state for a wrong code and clears the red boxes on edit', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockRejectedValue(
      apiError(400, 'code_invalid', { detail: 'That code is not right', attemptsRemaining: 2 }),
    );
    await renderStep();

    await enterCode(user, '123456');
    await user.click(verifyButton());

    expect(await screen.findByRole('heading', { name: "Let's try that again" })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'That code is invalid or has expiredTry again or request a new registration code. 2 tries left.',
    );
    const firstBox = screen.getByRole('textbox', { name: 'Digit 1 of 6' });
    expect(firstBox).toHaveAttribute('aria-invalid', 'true');
    expect(firstBox).toHaveValue('1');

    await user.click(firstBox);
    await user.keyboard('4');

    expect(firstBox).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('heading', { name: "Let's try that again" })).toBeVisible();
  });

  it('shows a friendly message when the check fails for another reason', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockRejectedValue(new Error('network down'));
    await renderStep();

    await enterCode(user, '482916');
    await user.click(verifyButton());

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('heading', { name: 'Enter your code' })).toBeVisible();
    expect(screen.queryByText('network down')).not.toBeInTheDocument();
  });

  it('sends a new code, clears the boxes and waits 30 seconds before allowing another', async () => {
    // 30 seconds before the server's resendAvailableAt (10:00:30).
    jest.useFakeTimers({ now: new Date('2026-12-01T10:00:00.000Z') });
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockResendCode.mockResolvedValue(REGISTRATION);
    await renderStep();
    await enterCode(user, '123');

    await user.click(screen.getByRole('button', { name: "Didn't get it? Resend code" }));

    expect(await screen.findByRole('heading', { name: 'A new code is on its way' })).toBeVisible();
    expect(screen.getByText('New code sent')).toBeVisible();
    const firstBox = screen.getByRole('textbox', { name: 'Digit 1 of 6' });
    expect(firstBox).toHaveValue('');
    expect(firstBox).toHaveFocus();
    expect(mockResendCode).toHaveBeenCalledWith({ registrationId: 'reg-1' }, expect.anything());
    expect(screen.getByText('You can request another code in 00:30.')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: "Didn't get it? Resend code" }),
    ).not.toBeInTheDocument();

    // The countdown ticks once per second, each tick scheduled after the previous render.
    for (let second = 0; second < RESEND_COOLDOWN_SECONDS; second += 1) {
      act(() => jest.advanceTimersByTime(1000));
    }

    expect(screen.getByRole('button', { name: "Didn't get it? Resend code" })).toBeEnabled();
  });

  it('shows a friendly message when a new code cannot be sent', async () => {
    const user = userEvent.setup();
    mockResendCode.mockRejectedValue(new Error('network down'));
    await renderStep();

    await user.click(screen.getByRole('button', { name: "Didn't get it? Resend code" }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
  });

  it('says "1 try left" in the singular', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockRejectedValue(apiError(400, 'code_invalid', { attemptsRemaining: 1 }));
    await renderStep();

    await enterCode(user, '123456');
    await user.click(verifyButton());

    expect(await screen.findByRole('alert')).toHaveTextContent('1 try left.');
  });

  it('leaves the tries out when the API does not say how many are left', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockRejectedValue(apiError(400, 'code_invalid', { detail: 'Wrong code' }));
    await renderStep();

    await enterCode(user, '123456');
    await user.click(verifyButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Try again or request a new registration code\.$/,
    );
  });

  it('waits the usual 30 seconds when a new code is asked for too soon without a wait', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockResendCode.mockRejectedValue(apiError(429, 'resend_too_soon', { detail: 'Please wait' }));
    await renderStep();

    await user.click(screen.getByRole('button', { name: "Didn't get it? Resend code" }));

    expect(await screen.findByText('You can request another code in 00:30.')).toBeVisible();
  });

  it('waits the usual 30 seconds when the new code has no readable resend time', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockResendCode.mockResolvedValue({ ...REGISTRATION, resendAvailableAt: 'not a date' });
    await renderStep();

    await user.click(screen.getByRole('button', { name: "Didn't get it? Resend code" }));

    expect(await screen.findByText('You can request another code in 00:30.')).toBeVisible();
  });

  it('asks for a new code after too many wrong tries', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockRejectedValue(
      apiError(429, 'too_many_attempts', { detail: 'Too many wrong codes' }),
    );
    await renderStep();

    await enterCode(user, '123456');
    await user.click(verifyButton());

    expect(await screen.findByRole('heading', { name: "Let's try that again" })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Too many wrong codesRequest a new code to try again.',
    );
    expect(screen.getByRole('textbox', { name: 'Digit 1 of 6' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('offers to start again when the sign-up has expired', async () => {
    const user = userEvent.setup();
    mockVerifyCode.mockRejectedValue(
      apiError(404, 'registration_not_found', { detail: 'We could not find that sign-up' }),
    );
    await renderStep();

    await enterCode(user, '482916');
    await user.click(verifyButton());

    expect(await screen.findByRole('alert')).toHaveTextContent('We could not find that sign-up');
    expect(screen.getByRole('link', { name: 'Start again' })).toHaveAttribute('href', '/signup');
  });

  it('waits as long as the server says when a new code is asked for too soon', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockResendCode.mockRejectedValue(
      apiError(429, 'resend_too_soon', { detail: 'Please wait', retryAfterSeconds: 12 }),
    );
    await renderStep();

    await user.click(screen.getByRole('button', { name: "Didn't get it? Resend code" }));

    expect(await screen.findByText('You can request another code in 00:12.')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('links back to step 1 to fix the email or number', async () => {
    await renderStep();

    expect(
      screen.getByRole('link', { name: 'Wrong email or number? Go back and edit' }),
    ).toHaveAttribute('href', '/signup');
  });
});
