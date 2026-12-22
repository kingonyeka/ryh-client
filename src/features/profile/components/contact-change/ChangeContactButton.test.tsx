import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError, RATE_LIMITED } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { requestContactChange, verifyContactChange } from '../../api';
import { ChangeContactButton } from './ChangeContactButton';

jest.mock('../../api', () => ({
  requestContactChange: jest.fn(),
  verifyContactChange: jest.fn(),
}));

const mockRequest = jest.mocked(requestContactChange);
const mockVerify = jest.mocked(verifyContactChange);

// POST /account/email/change → 202, as the API reference shows it.
const SENT = {
  kind: 'email',
  sentTo: 'n•••@example.com',
  expiresAt: '2026-12-19T10:10:00.000Z',
  resendAvailableAt: new Date(Date.now() + 30_000).toISOString(),
};

function setup(kind: 'email' | 'phone' = 'email', hasCurrent = true) {
  const user = userEvent.setup();
  const view = renderWithClient(<ChangeContactButton kind={kind} hasCurrent={hasCurrent} />);
  return { user, ...view };
}

async function enterCode(user: ReturnType<typeof userEvent.setup>, code = '048216') {
  await user.click(screen.getByRole('textbox', { name: 'Digit 1 of 6' }));
  await user.keyboard(code);
}

const dialog = () => screen.getByRole('dialog');

describe('ChangeContactButton', () => {
  beforeEach(() => {
    mockRequest.mockReset().mockResolvedValue(SENT);
    mockVerify.mockReset().mockResolvedValue({ ...TEST_ACCOUNT, email: 'new@example.com' });
  });

  it('changes the email once the code from the new address is entered', async () => {
    const { user, queryClient } = setup();

    await user.click(screen.getByRole('button', { name: 'Change email' }));
    expect(within(dialog()).getByRole('heading', { name: 'Change your email' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'New email' })).toHaveFocus();
    await user.type(screen.getByRole('textbox', { name: 'New email' }), 'new@example.com');
    await user.click(screen.getByRole('button', { name: 'Send code' }));

    expect(mockRequest).toHaveBeenCalledWith('email', 'new@example.com');
    expect(await within(dialog()).findByRole('heading', { name: 'Enter the code' })).toBeVisible();
    expect(dialog()).toHaveTextContent('We emailed a 6-digit code to n•••@example.com.');
    expect(screen.getByText(/You can send a new code in/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();

    await enterCode(user);
    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(mockVerify).toHaveBeenCalledWith('email', '048216');
    expect(await screen.findByText('Email updated')).toBeVisible();
    expect(screen.getByText("We've let your old address know.")).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toMatchObject({ email: 'new@example.com' });
  });

  it('checks the new email before sending, and explains what the API refuses', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Change email' }));
    const field = screen.getByRole('textbox', { name: 'New email' });

    await user.type(field, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(field).toHaveAccessibleDescription(/Enter a valid email address/);
    expect(mockRequest).not.toHaveBeenCalled();

    mockRequest.mockRejectedValueOnce(new ApiError(409, { code: 'email_taken' }));
    await user.clear(field);
    await user.type(field, 'taken@example.com');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await waitFor(() =>
      expect(field).toHaveAccessibleDescription(
        /Another account uses this email\. Please use a different one\./,
      ),
    );

    mockRequest.mockRejectedValueOnce(new ApiError(400, { code: 'unchanged' }));
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await waitFor(() => expect(field).toHaveAccessibleDescription(/That's already your email\./));

    mockRequest.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(await screen.findByText("We couldn't send the code")).toBeVisible();
  });

  it('goes to the code when one was sent a moment ago', async () => {
    const { user } = setup();
    mockRequest.mockRejectedValueOnce(
      new ApiError(429, { code: 'resend_too_soon', retryAfterSeconds: 12 }),
    );
    await user.click(screen.getByRole('button', { name: 'Change email' }));
    await user.type(screen.getByRole('textbox', { name: 'New email' }), 'new@example.com');
    await user.click(screen.getByRole('button', { name: 'Send code' }));

    expect(await screen.findByText('new@example.com')).toBeVisible();
    expect(screen.getByText('You can send a new code in 0:12')).toBeVisible();
  });

  it('says what went wrong with the code, and sends a new one', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Change email' }));
    await user.type(screen.getByRole('textbox', { name: 'New email' }), 'new@example.com');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await screen.findByRole('heading', { name: 'Enter the code' });

    mockVerify.mockRejectedValueOnce(
      new ApiError(400, { code: 'code_invalid', attemptsRemaining: 3 }),
    );
    await enterCode(user, '111111');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That code is wrong or has expired. 3 tries left.',
    );

    mockVerify.mockRejectedValueOnce(new ApiError(429, { code: 'too_many_attempts' }));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many wrong codes. Send a new code and try again.',
    );

    mockVerify.mockRejectedValueOnce(new ApiError(404, { code: 'no_pending_change' }));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That code no longer works.');

    mockVerify.mockRejectedValueOnce(new ApiError(429, { code: RATE_LIMITED }));
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await within(dialog()).findByText('Too many attempts')).toBeVisible();
    expect(within(dialog()).getByText('Please wait a moment and try again.')).toBeVisible();
  });

  it('sends a new code once the wait is over', async () => {
    mockRequest.mockResolvedValue({ ...SENT, resendAvailableAt: new Date().toISOString() });
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Change email' }));
    await user.type(screen.getByRole('textbox', { name: 'New email' }), 'new@example.com');
    await user.click(screen.getByRole('button', { name: 'Send code' }));

    await user.click(await screen.findByRole('button', { name: 'Send a new code' }));

    expect(mockRequest).toHaveBeenLastCalledWith('email', 'new@example.com');
    expect(
      await screen.findByText('We sent a new code. Only the newest one works.'),
    ).toBeInTheDocument();
  });

  it('adds a mobile number, with the "+" already there', async () => {
    mockRequest.mockResolvedValue({ ...SENT, kind: 'sms', sentTo: '+1••••••2290' });
    mockVerify.mockResolvedValue({ ...TEST_ACCOUNT, phone: '+15550142290' });
    const { user } = setup('phone', false);

    await user.click(screen.getByRole('button', { name: 'Add mobile number' }));
    expect(within(dialog()).getByRole('heading', { name: 'Add a mobile number' })).toBeVisible();
    const field = screen.getByRole('textbox', { name: 'New mobile number' });
    await user.type(field, '12');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(field).toHaveAccessibleDescription(/Enter a valid mobile number/);

    await user.type(field, '5550142290');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(mockRequest).toHaveBeenCalledWith('phone', '+125550142290');
    expect(await screen.findByText(/We texted a 6-digit code to/)).toBeVisible();

    await enterCode(user);
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Mobile number updated')).toBeVisible();
  });

  it('closes without changing anything', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Change email' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockRequest).not.toHaveBeenCalled();
  });
});
