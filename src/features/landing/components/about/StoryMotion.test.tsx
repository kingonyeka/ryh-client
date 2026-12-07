import { act, render, screen } from '@testing-library/react';

import { StoryMotion } from './StoryMotion';

type Callback = (entries: { isIntersecting: boolean; target: Element }[]) => void;

let observed: Element[] = [];
let callback: Callback = () => undefined;

class FakeIntersectionObserver {
  constructor(onChange: Callback) {
    callback = onChange;
  }
  observe(element: Element) {
    observed.push(element);
  }
  unobserve() {}
  disconnect() {}
}

function renderStory() {
  return render(
    <StoryMotion>
      <ol>
        <li data-reveal>
          <span data-timeline-dot />
          2019
        </li>
        <li data-reveal>
          <span data-timeline-dot />
          2025
        </li>
      </ol>
    </StoryMotion>,
  );
}

function container() {
  return screen.getByRole('list').parentElement;
}

describe('StoryMotion', () => {
  afterEach(() => {
    observed = [];
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('shows everything as it is where the browser cannot tell what is in view', () => {
    renderStory();

    expect(container()).not.toHaveAttribute('data-motion');
    expect(screen.getByText('2019')).toBeVisible();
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
    renderStory();

    expect(container()).not.toHaveAttribute('data-motion');
    expect(observed).toHaveLength(0);
  });

  it('reveals each block as it scrolls into view and tracks the timeline line', () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    renderStory();

    expect(container()).toHaveAttribute('data-motion', 'on');
    expect(observed).toHaveLength(2);
    expect(container()?.style.getPropertyValue('--story-progress')).not.toBe('');

    const [first, second] = observed;
    act(() => callback([{ isIntersecting: true, target: first! }]));
    expect(first).toHaveAttribute('data-shown');
    expect(second).not.toHaveAttribute('data-shown');

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(container()?.style.getPropertyValue('--story-shift')).toMatch(/px$/);
  });
});
