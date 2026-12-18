import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { useShareLink } from './useShareLink';

const LINK = {
  title: 'Complete Metabolic Reset Course',
  url: 'https://app.example.com/certificates/c1',
};

function ShareButton() {
  const share = useShareLink();
  return <button onClick={() => share.mutate(LINK)}>Share</button>;
}

const abort = () => Object.assign(new Error('closed'), { name: 'AbortError' });

describe('useShareLink', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
  });

  it("uses the phone's share sheet when there is one", async () => {
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    const user = userEvent.setup();
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    renderWithClient(<ShareButton />);

    await user.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() => expect(share).toHaveBeenCalledWith(LINK));
    expect(writeText).not.toHaveBeenCalled();
  });

  it('does nothing more when they close the share sheet', async () => {
    Object.defineProperty(navigator, 'share', {
      value: jest.fn().mockRejectedValue(abort()),
      configurable: true,
    });
    const user = userEvent.setup();
    const writeText = jest.spyOn(navigator.clipboard, 'writeText');
    renderWithClient(<ShareButton />);

    await user.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() => expect(navigator.share).toHaveBeenCalled());
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByText('Link copied')).not.toBeInTheDocument();
  });

  it("copies the link when the share sheet can't open, and says when that fails too", async () => {
    Object.defineProperty(navigator, 'share', {
      value: jest.fn().mockRejectedValue(new Error('not allowed')),
      configurable: true,
    });
    const user = userEvent.setup();
    jest.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    renderWithClient(<ShareButton />);

    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByText("We couldn't copy the link")).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByText('Link copied')).toBeVisible();
  });
});
