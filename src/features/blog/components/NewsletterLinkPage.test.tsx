import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { NewsletterLinkPage } from './NewsletterLinkPage';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const TOKEN = 'f3b1c2d4e5a6b7c8d9e0';
const EMAIL = 'jane.test@example.com';

describe('NewsletterLinkPage', () => {
  beforeEach(() => mockApi.mockReset());

  it('confirms only once the button is pressed', async () => {
    const user = userEvent.setup();
    mockApi.mockResolvedValue({ status: 'subscribed', email: EMAIL });
    renderWithClient(<NewsletterLinkPage action="confirm" token={TOKEN} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Confirm your subscription' }),
    ).toBeVisible();
    expect(mockApi).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Confirm my subscription' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'You’re subscribed' }),
    ).toBeVisible();
    expect(screen.getByText(`The Sunday read will go to ${EMAIL} every Sunday.`)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Read the journal' })).toHaveAttribute('href', '/blog');
    expect(mockApi).toHaveBeenCalledWith('/newsletter/confirm', {
      method: 'POST',
      auth: false,
      body: { token: TOKEN },
    });
  });

  it('unsubscribes', async () => {
    const user = userEvent.setup();
    mockApi.mockResolvedValue({ status: 'unsubscribed', email: EMAIL });
    renderWithClient(<NewsletterLinkPage action="unsubscribe" token={TOKEN} />);

    await user.click(screen.getByRole('button', { name: 'Unsubscribe' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'You’re unsubscribed' }),
    ).toBeVisible();
    expect(screen.getByText(`We won’t send the Sunday read to ${EMAIL} again.`)).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/newsletter/unsubscribe', expect.anything());
  });

  it.each([undefined, 'short'])('says a link without a real token (%p) isn’t valid', (token) => {
    renderWithClient(<NewsletterLinkPage action="confirm" token={token} />);

    expect(screen.getByRole('heading', { level: 1, name: 'This link isn’t valid' })).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('says the link isn’t valid when the API doesn’t know it', async () => {
    const user = userEvent.setup();
    mockApi.mockRejectedValue(new ApiError(404, { status: 404, code: 'newsletter_link_invalid' }));
    renderWithClient(<NewsletterLinkPage action="unsubscribe" token={TOKEN} />);

    await user.click(screen.getByRole('button', { name: 'Unsubscribe' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'This link isn’t valid' }),
    ).toBeVisible();
  });

  it.each([
    [new ApiError(429, { status: 429 }), 'Too many tries. Please wait a minute and try again.'],
    [new ApiError(503, { status: 503 }), 'We couldn’t do that just now. Please try again.'],
  ])('explains a failure (%p) and keeps the button to try again', async (error, message) => {
    const user = userEvent.setup();
    mockApi.mockRejectedValue(error);
    renderWithClient(<NewsletterLinkPage action="confirm" token={TOKEN} />);

    await user.click(screen.getByRole('button', { name: 'Confirm my subscription' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('button', { name: 'Confirm my subscription' })).toBeEnabled();
  });
});
