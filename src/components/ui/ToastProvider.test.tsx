import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TOAST_DURATION_MS, ToastProvider, useToast } from './ToastProvider';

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

describe('ToastProvider', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('announces a toast through an always-present status region', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();
    expect(region).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));

    expect(region).toHaveTextContent('Welcome to Reclaim, Jane');
    expect(region).toHaveTextContent('Your account is ready. Start with the free assessment.');
  });

  it('shows one toast at a time, the newest replacing the last', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));
    await user.click(screen.getByRole('button', { name: 'Show saved' }));

    expect(region).toHaveTextContent('Saved');
    expect(region).not.toHaveTextContent('Welcome to Reclaim');
  });

  it('closes on Escape or when dismissed', async () => {
    const user = userEvent.setup();
    const region = renderWithToasts();

    await user.click(screen.getByRole('button', { name: 'Show welcome' }));
    await user.keyboard('{Escape}');
    expect(region).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Show saved' }));
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(region).toBeEmptyDOMElement();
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
    const toast = region.firstElementChild as HTMLElement;
    fireEvent.pointerEnter(toast);
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS * 2));
    expect(region).not.toBeEmptyDOMElement();

    fireEvent.pointerLeave(toast);
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS));
    expect(region).toBeEmptyDOMElement();
  });

  it('pauses while something inside it has focus', () => {
    jest.useFakeTimers();
    const region = renderWithToasts();

    fireEvent.click(screen.getByRole('button', { name: 'Show saved' }));
    const toast = region.firstElementChild as HTMLElement;
    fireEvent.focus(toast);
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS * 2));
    expect(region).toHaveTextContent('Saved');

    fireEvent.blur(toast);
    act(() => jest.advanceTimersByTime(TOAST_DURATION_MS));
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
