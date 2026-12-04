import { act, renderHook } from '@testing-library/react';

import { useScrollSpy } from './useScrollSpy';

const IDS = ['one', 'two', 'three'];

// jsdom has no layout: each section reports the top it is given here.
function placeSections(tops: Record<string, number>) {
  document.body.innerHTML = IDS.map((id) => `<section id="${id}"></section>`).join('');
  for (const id of IDS) {
    jest
      .spyOn(document.getElementById(id)!, 'getBoundingClientRect')
      .mockImplementation(() => ({ top: tops[id] ?? 0 }) as DOMRect);
  }
}

function scrollTo(tops: Record<string, number>) {
  placeSections(tops);
  act(() => {
    window.dispatchEvent(new Event('scroll'));
    jest.runOnlyPendingTimers();
  });
}

describe('useScrollSpy', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('marks the first section before any has been scrolled to', () => {
    placeSections({ one: 300, two: 900, three: 1500 });
    const { result } = renderHook(() => useScrollSpy(IDS));

    expect(result.current).toBe('one');
  });

  it('marks the last section whose top has passed the reading line', () => {
    placeSections({ one: 300, two: 900, three: 1500 });
    const { result } = renderHook(() => useScrollSpy(IDS));

    scrollTo({ one: -800, two: 40, three: 600 });
    expect(result.current).toBe('two');

    scrollTo({ one: -1600, two: -700, three: 100 });
    expect(result.current).toBe('three');
  });

  it('stops listening when unmounted', () => {
    placeSections({ one: 0 });
    const removeListener = jest.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useScrollSpy(IDS));

    window.dispatchEvent(new Event('scroll'));
    unmount();

    expect(removeListener).toHaveBeenCalledWith('scroll', expect.any(Function));
  });
});
