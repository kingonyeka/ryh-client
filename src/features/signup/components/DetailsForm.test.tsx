import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { startSignup } from '../api';
import { apiError, REGISTRATION } from '../test-data';
import { DetailsForm } from './DetailsForm';
import { SignupProvider } from './SignupProvider';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('../api', () => ({ startSignup: jest.fn() }));

const mockStartSignup = jest.mocked(startSignup);

const DETAILS = {
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '+1 555 014 2290',
};

// The provider stays mounted while the form can leave and return, like moving between steps.
function SignupStep({ isFormShown = true }: { isFormShown?: boolean }) {
  return <SignupProvider>{isFormShown && <DetailsForm />}</SignupProvider>;
}

function renderForm() {
  return renderWithClient(<SignupStep />);
}

async function fillIn(user: UserEvent) {
  await user.type(screen.getByLabelText('Full name'), DETAILS.fullName);
  await user.type(screen.getByLabelText('Email address'), DETAILS.email);
  await user.type(screen.getByLabelText('Mobile number (optional)'), DETAILS.phone);
}

function submit(user: UserEvent) {
  return user.click(screen.getByRole('button', { name: 'Send my code' }));
}

function sentKey(callIndex: number) {
  return mockStartSignup.mock.calls[callIndex]?.[1].idempotencyKey;
}

describe('DetailsForm', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockStartSignup.mockReset();
  });

  it('shows an example in each empty field', () => {
    renderForm();

    expect(screen.getByLabelText('Full name')).toHaveAttribute('placeholder', 'e.g. Jane Test');
    expect(screen.getByLabelText('Email address')).toHaveAttribute(
      'placeholder',
      'name@example.com',
    );
    expect(screen.getByLabelText('Mobile number (optional)')).toHaveAttribute(
      'placeholder',
      '1 555 000 0000',
    );
  });

  it('shows an error under each empty required field and focuses the first one', async () => {
    const user = userEvent.setup();
    renderForm();

    await submit(user);

    const nameInput = screen.getByLabelText('Full name');
    expect(nameInput).toHaveFocus();
    expect(nameInput).toHaveAccessibleDescription(/Enter your full name\./);
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Mobile number (optional)')).not.toHaveAttribute('aria-invalid');
    expect(mockStartSignup).not.toHaveBeenCalled();
  });

  it('clears a field error as soon as the field is edited', async () => {
    const user = userEvent.setup();
    renderForm();
    await submit(user);

    await user.type(screen.getByLabelText('Full name'), 'J');

    expect(screen.getByLabelText('Full name')).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText('Enter your full name.')).not.toBeInTheDocument();
  });

  it('sends the code with an idempotency key and goes to the verify step', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockResolvedValue(REGISTRATION);
    renderForm();

    await fillIn(user);
    await submit(user);

    expect(mockStartSignup).toHaveBeenCalledWith(DETAILS, {
      idempotencyKey: expect.any(String),
    });
    expect(mockPush).toHaveBeenCalledWith('/signup/verify');
  });

  it('signs up without a phone number', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockResolvedValue({ ...REGISTRATION, phoneMasked: null });
    renderForm();

    await user.type(screen.getByLabelText('Full name'), DETAILS.fullName);
    await user.type(screen.getByLabelText('Email address'), DETAILS.email);
    await submit(user);

    expect(mockStartSignup).toHaveBeenCalledWith(
      { fullName: DETAILS.fullName, email: DETAILS.email, phone: '' },
      { idempotencyKey: expect.any(String) },
    );
    expect(mockPush).toHaveBeenCalledWith('/signup/verify');
  });

  it('disables the button and says "Sending…" while the request runs', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockReturnValue(new Promise(() => {}));
    renderForm();

    await fillIn(user);
    await submit(user);

    expect(await screen.findByText('Sending…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send my code' })).toBeDisabled();
  });

  it('shows a friendly error and retries with the same key', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockRejectedValueOnce(new Error('network down'));
    mockStartSignup.mockResolvedValueOnce(REGISTRATION);
    renderForm();

    await fillIn(user);
    await submit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.queryByText('network down')).not.toBeInTheDocument();

    await submit(user);

    expect(sentKey(1)).toBe(sentKey(0));
    expect(mockPush).toHaveBeenCalledWith('/signup/verify');
  });

  it('uses a new key once the details are edited after a failure', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockRejectedValueOnce(new Error('network down'));
    mockStartSignup.mockResolvedValueOnce(REGISTRATION);
    renderForm();

    await fillIn(user);
    await submit(user);
    await screen.findByRole('alert');

    await user.type(screen.getByLabelText('Full name'), 'r');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await submit(user);

    expect(sentKey(1)).not.toBe(sentKey(0));
  });

  it('offers log in when the email already has an account', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockRejectedValueOnce(
      apiError(409, 'email_already_registered', { detail: 'That email already has an account' }),
    );
    renderForm();

    await fillIn(user);
    await submit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('That email already has an account');
    expect(screen.getByRole('link', { name: 'Log in instead' })).toHaveAttribute('href', '/login');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("shows the API's field errors under the fields instead of in a box", async () => {
    const user = userEvent.setup();
    mockStartSignup.mockRejectedValueOnce(
      apiError(400, 'validation_failed', {
        detail: 'Some fields are invalid',
        errors: [{ field: 'phone', message: 'Enter your mobile number with the country code' }],
      }),
    );
    renderForm();

    await fillIn(user);
    await submit(user);

    const phone = screen.getByLabelText('Mobile number (optional)');
    expect(await screen.findByText('Enter your mobile number with the country code')).toBeVisible();
    expect(phone).toHaveAttribute('aria-invalid', 'true');
    expect(phone).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('puts the "+" in for them, and checks the number before calling the API', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Full name'), DETAILS.fullName);
    await user.type(screen.getByLabelText('Email address'), DETAILS.email);
    await user.type(screen.getByLabelText('Mobile number (optional)'), '555 01');
    await submit(user);

    expect(screen.getByLabelText('Mobile number (optional)')).toHaveAccessibleDescription(
      /Enter a valid mobile number, including the country code/,
    );
    expect(mockStartSignup).not.toHaveBeenCalled();
  });

  it('prefills the details when the user comes back to edit them', async () => {
    const user = userEvent.setup();
    mockStartSignup.mockResolvedValue(REGISTRATION);
    const { rerender } = renderForm();

    await fillIn(user);
    await submit(user);
    rerender(<SignupStep isFormShown={false} />);
    rerender(<SignupStep />);

    expect(screen.getByLabelText('Full name')).toHaveValue(DETAILS.fullName);
    expect(screen.getByLabelText('Email address')).toHaveValue(DETAILS.email);
    // The "+" is part of the field, not typed.
    expect(screen.getByLabelText('Mobile number (optional)')).toHaveValue('1 555 014 2290');
  });
});
