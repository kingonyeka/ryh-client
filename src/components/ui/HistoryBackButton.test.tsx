import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HistoryBackButton } from './HistoryBackButton';

const mockBack = jest.fn();
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: mockBack, push: mockPush }),
}));

function setHistoryLength(length: number) {
  jest.spyOn(window.history, 'length', 'get').mockReturnValue(length);
}

describe('HistoryBackButton', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    mockBack.mockClear();
    mockPush.mockClear();
  });

  it('goes back when there is a previous page', async () => {
    const user = userEvent.setup();
    setHistoryLength(3);
    render(<HistoryBackButton fallbackHref="/" />);

    await user.click(screen.getByRole('button', { name: 'Back' }));

    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('goes to the fallback when the page was opened directly', async () => {
    const user = userEvent.setup();
    setHistoryLength(1);
    render(<HistoryBackButton fallbackHref="/home">Back home</HistoryBackButton>);

    await user.click(screen.getByRole('button', { name: 'Back home' }));

    expect(mockPush).toHaveBeenCalledWith('/home');
    expect(mockBack).not.toHaveBeenCalled();
  });
});
