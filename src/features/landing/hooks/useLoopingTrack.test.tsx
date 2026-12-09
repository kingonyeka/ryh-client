import { act, fireEvent, render, screen } from '@testing-library/react';

import { useLoopingTrack } from './useLoopingTrack';

const CARD_PX = 100;
const SETTLE_MS = 200;
const scrollTo = jest.fn();
const ignore = () => undefined;

function Row({
  count,
  index,
  onSettle = ignore,
}: {
  count: number;
  index: number;
  onSettle?: (index: number) => void;
}) {
  const ref = useLoopingTrack({ count, index, onSettle });
  return (
    <ul ref={ref} aria-label="Row">
      {Array.from({ length: count * 4 }, (_, position) => (
        <li key={position}>{position}</li>
      ))}
    </ul>
  );
}

function lastCall() {
  return scrollTo.mock.lastCall?.[0] as ScrollToOptions | undefined;
}

describe('useLoopingTrack', () => {
  let width = CARD_PX;

  beforeEach(() => {
    jest.useFakeTimers();
    scrollTo.mockClear();
    width = CARD_PX;
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => width);
    Element.prototype.scrollTo = scrollTo;
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'scrollTo');
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('moves without animation for people who prefer reduced motion', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({ matches: true, media: query }),
    });
    const { rerender } = render(<Row count={3} index={0} />);

    rerender(<Row count={3} index={1} />);
    expect(lastCall()).toEqual({ left: 4 * CARD_PX, behavior: 'auto' });
  });

  it('ignores a scroll before the cards have a width', () => {
    const onSettle = jest.fn();
    render(<Row count={3} index={0} onSettle={onSettle} />);
    width = 0;

    fireEvent(screen.getByRole('list'), new Event('scrollend'));
    expect(onSettle).not.toHaveBeenCalled();
  });

  it('treats a pause in scrolling as the end where browsers have no scrollend', () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'onscrollend');
    const prototypeDescriptor = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(window) as object,
      'onscrollend',
    );
    Reflect.deleteProperty(window, 'onscrollend');
    Reflect.deleteProperty(Object.getPrototypeOf(window) as object, 'onscrollend');
    const onSettle = jest.fn();

    try {
      render(<Row count={3} index={0} onSettle={onSettle} />);
      const row = screen.getByRole('list');
      // Already resting on a card: no correcting scroll needed.
      Object.defineProperty(row, 'scrollLeft', { configurable: true, value: 5 * CARD_PX });
      scrollTo.mockClear();
      fireEvent.scroll(row);
      fireEvent.scroll(row);
      act(() => {
        jest.advanceTimersByTime(SETTLE_MS);
      });

      expect(onSettle).toHaveBeenCalledTimes(1);
      expect(onSettle).toHaveBeenCalledWith(2);
      expect(scrollTo).not.toHaveBeenCalled();
    } finally {
      if (descriptor) Object.defineProperty(window, 'onscrollend', descriptor);
      if (prototypeDescriptor) {
        Object.defineProperty(
          Object.getPrototypeOf(window) as object,
          'onscrollend',
          prototypeDescriptor,
        );
      }
    }
  });
});
