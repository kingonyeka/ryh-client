import { act, render, screen } from '@testing-library/react';

import { StoryMotion } from './StoryMotion';

let observed: Element[] = [];

class FakeIntersectionObserver {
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

  it('tracks the timeline line and drifts the photo (the template reveals the blocks)', () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    renderStory();

    expect(container()).toHaveAttribute('data-motion', 'on');
    expect(observed).toHaveLength(0);
    expect(container()?.style.getPropertyValue('--story-progress')).not.toBe('');

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(container()?.style.getPropertyValue('--story-shift')).toMatch(/px$/);
  });
});
