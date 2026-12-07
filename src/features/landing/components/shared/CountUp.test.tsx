import { act, render, screen } from '@testing-library/react';

import { CountUpText } from './CountUp';

type Entry = { isIntersecting: boolean; target: Element };
let callback: (entries: Entry[]) => void = () => undefined;

class FakeIntersectionObserver {
  constructor(onChange: (entries: Entry[]) => void) {
    callback = onChange;
  }
  observe() {}
  disconnect() {}
}

describe('CountUpText', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(window, 'matchMedia');
    jest.restoreAllMocks();
  });

  it('shows the real number straight away, and reads it once to screen readers', () => {
    render(
      <p>
        Cohorts capped at <CountUpText text="12, so it stays useful" />
      </p>,
    );

    expect(screen.getByText('Cohorts capped at', { exact: false })).toHaveTextContent(
      'Cohorts capped at 1212, so it stays useful',
    );
    expect(document.querySelector('[aria-hidden="true"]')).toHaveTextContent('12');
    expect(document.querySelector('.sr-only')).toHaveTextContent('12');
  });

  it('counts up to the number once it scrolls into view', () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    let now = 0;
    const frames: FrameRequestCallback[] = [];
    jest.spyOn(performance, 'now').mockImplementation(() => now);
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => {
      frames.push(frame);
      return frames.length;
    });
    render(<CountUpText text="55 lessons" />);
    const shown = document.querySelector('[aria-hidden="true"]');

    act(() => callback([{ isIntersecting: true, target: document.body }]));
    act(() => frames.shift()?.(0));
    expect(shown).toHaveTextContent('0');

    now = 2000;
    act(() => frames.shift()?.(2000));
    expect(shown).toHaveTextContent('55');
  });

  it('stays still for people who prefer reduced motion', () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({ matches: true, media: query }),
    });
    render(<CountUpText text="90-day roadmap" />);

    expect(document.querySelector('[aria-hidden="true"]')).toHaveTextContent('90');
  });
});
