import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { SundayReadCard } from './SundayReadCard';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const EMAIL = 'jane.test@example.com';

describe('SundayReadCard', () => {
  beforeEach(() => mockApi.mockReset());

  it('signs up and says to check the inbox', async () => {
    const user = userEvent.setup();
    mockApi.mockResolvedValue({ status: 'check_your_email' });
    renderWithClient(<SundayReadCard />);

    await user.type(screen.getByRole('textbox', { name: 'Your email' }), ` ${EMAIL} `);
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));

    expect(await screen.findByText('Check your inbox to confirm.')).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(mockApi).toHaveBeenCalledWith('/newsletter/subscribe', {
      method: 'POST',
      auth: false,
      body: { email: EMAIL, source: 'blog' },
    });
  });

  it('asks for a real address before sending anything', async () => {
    const user = userEvent.setup();
    renderWithClient(<SundayReadCard />);

    const field = screen.getByRole('textbox', { name: 'Your email' });
    await user.type(field, 'jane@');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter an email address like');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription(/Enter an email address like/);
    expect(mockApi).not.toHaveBeenCalled();
  });

  it.each([
    [new ApiError(429, { status: 429 }), 'Too many tries. Please wait a minute and try again.'],
    [new ApiError(400, { status: 400, code: 'validation_failed' }), 'Enter an email address like'],
    [new TypeError('Failed to fetch'), 'We couldn’t sign you up just now. Please try again.'],
  ])('explains a failed sign-up (%p) and lets them try again', async (error, message) => {
    const user = userEvent.setup();
    mockApi.mockRejectedValue(error);
    renderWithClient(<SundayReadCard />);

    await user.type(screen.getByRole('textbox', { name: 'Your email' }), EMAIL);
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('button', { name: 'Subscribe' })).toBeEnabled();
  });
});
