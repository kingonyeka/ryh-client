import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TOAST_DURATION_MS, ToastProvider, useToast } from './ToastProvider';

const mockUndo = jest.fn();

function ShowButtons() {
  const toast = useToast();
  return (
    <>
      <button
        type="button"
        onClick={() =>
          toast.show({
            title: 'Welcome to Reclaim, Jane',
            description: 'Your account is ready. Start with the free assessment.',
          })
        }
      >
        Show welcome
      </button>
      <button type="button" onClick={() => toast.show({ title: 'Saved' })}>
        Show saved
      </button>
      <button
        type="button"
        onClick={() =>
          toast.show({
            title: 'Profile photo updated',
            action: { label: 'Undo', onClick: mockUndo },
          })
        }
      >
        Show with undo
      </button>
      <button type="button" onClick={toast.dismiss}>
        Dismiss
      </button>
    </>
  );
}

function renderWithToasts() {
  render(
    <ToastProvider>
      <ShowButtons />
    </ToastProvider>,
  );
  return screen.getByRole('status');
}

function currentToast(region: HTMLElement) {
  return region.firstElementChild as HTMLElement;
}

// jsdom doesn't run CSS animations, so tests end them by hand.
function finishAnimation(region: HTMLElement) {
  fireEvent.animationEnd(currentToast(region));
}

function preferReducedMotion(isReduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({ matches: isReduced, media: query }),
  });
}

describe('ToastProvider', () => {
  afterEach(() => {
    jest.useRealTimers();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('announces a toast through an always-present status region', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();
    expect(region).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));

    expect(region).toHaveTextContent('Welcome to Reclaim, Jane');
    expect(region).toHaveTextContent('Your account is ready. Start with the free assessment.');
  });

  it('keeps the toast once its entrance animation ends', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    finishAnimation(region);

    expect(region).toHaveTextContent('Saved');
  });

  it('shows one toast at a time, the newest replacing the last', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));
    await user.click(screen.getByRole('button', { name: 'Show saved' }));

    expect(region).toHaveTextContent('Saved');
    expect(region).not.toHaveTextContent('Welcome to Reclaim');
  });

  it('stays visible until its exit animation finishes', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));
    await user.keyboard('{Escape}');
    expect(region).toHaveTextContent('Welcome to Reclaim, Jane');

    finishAnimation(region);
    expect(region).toBeEmptyDOMElement();
  });

  it('closes on Escape or when dismissed', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));
    await user.keyboard('{Escape}');
    finishAnimation(region);
    expect(region).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    finishAnimation(region);
    expect(region).toBeEmptyDOMElement();
  });

  it('removes the toast at once when the user prefers reduced motion', async () => {
    preferReducedMotion(true);
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    await user.keyboard('{Escape}');

    expect(region).toBeEmptyDOMElement();
  });

  it('still animates out when reduced motion is not requested', async () => {
    preferReducedMotion(false);
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    await user.keyboard('{Escape}');

    expect(region).toHaveTextContent('Saved');
  });

  it('shows a new toast straight away even while the last one is leaving', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    finishAnimation(region);

    expect(region).toHaveTextContent('Saved');
  });

  it('ignores other keys', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    await user.keyboard('a');

    expect(region).toHaveTextContent('Saved');
  });

  it('goes away on its own, but not while the pointer is over it', () => {
    jest.useFakeTimers();
    const region = renderWithToasts();

    fireEvent.click(screen.getByRole('button', { name: 'Show welcome' }));
    fireEvent.pointerEnter(currentToast(region));
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS * 2));
    expect(region).not.toBeEmptyDOMElement();

    fireEvent.pointerLeave(currentToast(region));
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS));
    finishAnimation(region);
    expect(region).toBeEmptyDOMElement();
  });

  it('pauses while something inside it has focus', () => {
    jest.useFakeTimers();
    const region = renderWithToasts();

    fireEvent.click(screen.getByRole('button', { name: 'Show saved' }));
    fireEvent.focus(currentToast(region));
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS * 2));
    expect(region).toHaveTextContent('Saved');

    fireEvent.blur(currentToast(region));
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS));
    finishAnimation(region);
    expect(region).toBeEmptyDOMElement();
  });

  it('offers an action that runs and then closes the toast', async () => {
    const user = userEvent.setup();
    preferReducedMotion(true);
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show with undo' }));
    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(mockUndo).toHaveBeenCalledTimes(1);
    expect(region).toBeEmptyDOMElement();
  });

  it('fails loudly when useToast is used outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useToast())).toThrow(
      'useToast must be used inside <ToastProvider>.',
    );

    jest.mocked(console.error).mockRestore();
  });
});
