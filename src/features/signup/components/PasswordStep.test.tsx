import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useEffect } from 'react';

import { renderWithClient } from '@/test/render';

import { completeSignup } from '../api';
import { useSignup } from '../hooks/useSignup';
import type { SignupState } from '../types';
import { PasswordStep } from './PasswordStep';
import { SignupProvider } from './SignupProvider';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  redirect: (path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  },
}));

jest.mock('../api', () => ({ ...jest.requireActual('../api'), completeSignup: jest.fn() }));

const mockCompleteSignup = jest.mocked(completeSignup);

const SEED: SignupState = {
  fullName: '  Jane   Test ',
  email: 'test@example.com',
  phone: '+1 555 014 2290',
  registrationId: 'reg-1',
  verificationToken: 'token-1',
};

let latestState: SignupState = {};

// Puts steps 1–2's data in context, like arriving from /signup/verify, then shows the step.
function ArrivedFromVerify() {
  const { state, update } = useSignup();
  useEffect(() => update(SEED), [update]);
  useEffect(() => {
    latestState = state;
  }, [state]);
  return state.verificationToken ? <PasswordStep /> : null;
}

async function renderStep() {
  renderWithClient(
    <SignupProvider>
      <ArrivedFromVerify />
    </SignupProvider>,
  );
  await screen.findByRole('heading', { name: 'Create a password' });
}

function passwordInput() {
  return screen.getByLabelText('Password');
}

function confirmInput() {
  return screen.getByLabelText('Confirm password');
}

function submitButton() {
  return screen.getByRole('button', { name: 'Create account & continue' });
}

async function fillIn(user: UserEvent, password: string, confirmation = password) {
  await user.type(passwordInput(), password);
  await user.type(confirmInput(), confirmation);
}

function sentKey(callIndex: number) {
  return mockCompleteSignup.mock.calls[callIndex]?.[1].idempotencyKey;
}

describe('PasswordStep', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockCompleteSignup.mockReset();
    latestState = {};
  });

  it('sends the user back to step 1 without a verified sign-up (refresh or direct visit)', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      renderWithClient(
        <SignupProvider>
          <PasswordStep />
        </SignupProvider>,
      ),
    ).toThrow('NEXT_REDIRECT /signup');

    jest.mocked(console.error).mockRestore();
  });

  it('describes the password field with the rules and their progress', async () => {
    const user = userEvent.setup();
    await renderStep();

    await user.type(passwordInput(), 'Password12');

    expect(passwordInput()).toHaveAccessibleDescription(/Strong password/);
    expect(passwordInput()).toHaveAttribute('autocomplete', 'new-password');
  });

  it('keeps the button disabled until the rules pass and both passwords match', async () => {
    const user = userEvent.setup();
    await renderStep();
    expect(submitButton()).toBeDisabled();

    await fillIn(user, 'password12');
    expect(submitButton()).toBeDisabled();

    await user.clear(passwordInput());
    await user.clear(confirmInput());
    await fillIn(user, 'Password12', 'Password1');
    expect(submitButton()).toBeDisabled();

    await user.type(confirmInput(), '2');
    expect(submitButton()).toBeEnabled();
  });

  it('says the passwords differ only after leaving the confirmation field', async () => {
    const user = userEvent.setup();
    await renderStep();

    await fillIn(user, 'Password12', 'Password1');
    expect(screen.queryByText("Passwords don't match.")).not.toBeInTheDocument();

    await user.tab();
    expect(confirmInput()).toHaveAccessibleDescription("Passwords don't match.");

    await user.click(confirmInput());
    await user.type(confirmInput(), '2');
    expect(screen.queryByText("Passwords don't match.")).not.toBeInTheDocument();
  });

  it('creates the account with a key, keeps only the first name and moves on', async () => {
    const user = userEvent.setup();
    mockCompleteSignup.mockResolvedValue(undefined);
    await renderStep();

    await fillIn(user, 'Password12');
    await user.click(submitButton());

    expect(mockCompleteSignup).toHaveBeenCalledWith(
      { verificationToken: 'token-1', password: 'Password12' },
      { idempotencyKey: expect.any(String) },
    );
    expect(mockPush).toHaveBeenCalledWith('/signup/done');
    expect(latestState.firstName).toBe('Jane');
    expect(JSON.stringify(latestState)).not.toContain('Password12');
  });

  it('says "Creating…" while the account is created', async () => {
    const user = userEvent.setup();
    mockCompleteSignup.mockReturnValue(new Promise(() => {}));
    await renderStep();

    await fillIn(user, 'Password12');
    await user.click(submitButton());

    expect(await screen.findByRole('button', { name: 'Creating…' })).toBeDisabled();
  });

  it('shows a friendly error and retries with the same key', async () => {
    const user = userEvent.setup();
    mockCompleteSignup.mockRejectedValueOnce(new Error('network down'));
    mockCompleteSignup.mockResolvedValueOnce(undefined);
    await renderStep();

    await fillIn(user, 'Password12');
    await user.click(submitButton());
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't create your account");
    expect(screen.queryByText('network down')).not.toBeInTheDocument();

    await user.click(submitButton());

    expect(sentKey(1)).toBe(sentKey(0));
    expect(mockPush).toHaveBeenCalledWith('/signup/done');
  });

  it('uses a new key once the password is edited after a failure', async () => {
    const user = userEvent.setup();
    mockCompleteSignup.mockRejectedValueOnce(new Error('network down'));
    mockCompleteSignup.mockResolvedValueOnce(undefined);
    await renderStep();

    await fillIn(user, 'Password12');
    await user.click(submitButton());
    await screen.findByRole('alert');

    await user.type(passwordInput(), '3');
    await user.type(confirmInput(), '3');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(submitButton());

    expect(sentKey(1)).not.toBe(sentKey(0));
  });
});
