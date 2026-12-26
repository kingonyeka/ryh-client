import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { ShareButtons } from './ShareButtons';

const TITLE = 'How to read your A1c result';

function setNavigator(values: Partial<Navigator>) {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(navigator, key, { configurable: true, value });
  }
}

describe('ShareButtons', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
  });

  it('opens the device’s share sheet with the post', async () => {
    const user = userEvent.setup();
    const share = jest.fn().mockResolvedValue(undefined);
    setNavigator({ share });
    renderWithClient(<ShareButtons title={TITLE} />);

    await user.click(screen.getByRole('button', { name: 'Share this post' }));

    expect(share).toHaveBeenCalledWith({ title: TITLE, url: window.location.href });
  });

  it('takes a closed share sheet quietly', async () => {
    const user = userEvent.setup();
    setNavigator({
      share: jest.fn().mockRejectedValue(new DOMException('Cancelled', 'AbortError')),
    });
    renderWithClient(<ShareButtons title={TITLE} />);

    await user.click(screen.getByRole('button', { name: 'Share this post' }));

    expect(screen.queryByText(/Link copied|couldn’t copy/)).not.toBeInTheDocument();
  });

  it('copies the link where there is no share sheet, and says so', async () => {
    const user = userEvent.setup();
    renderWithClient(<ShareButtons title={TITLE} />);

    await user.click(screen.getByRole('button', { name: 'Share this post' }));

    expect(await screen.findByText('Link copied')).toBeVisible();
    await expect(navigator.clipboard.readText()).resolves.toBe(window.location.href);
  });

  it('says when the link couldn’t be copied', async () => {
    const user = userEvent.setup();
    renderWithClient(<ShareButtons title={TITLE} />);
    jest.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));

    await user.click(screen.getByRole('button', { name: 'Copy the link' }));

    expect(
      await screen.findByText('We couldn’t copy the link. Copy it from the address bar.'),
    ).toBeVisible();
  });

  it('labels its buttons under a "Share" heading', () => {
    renderWithClient(<ShareButtons title={TITLE} />);

    expect(screen.getByRole('region', { name: 'Share' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Email this post' })).toBeVisible();
  });
});
