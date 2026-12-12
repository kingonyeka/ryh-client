import { act, render, screen } from '@testing-library/react';

import { StoryMotion, useActiveStoryStep } from './StoryMotion';

let observed: Element[] = [];

class FakeIntersectionObserver {
  observe(element: Element) {
    observed.push(element);
  }
  unobserve() {}
  disconnect() {}
}

function ActiveStep() {
  return <p>Active step: {String(useActiveStoryStep())}</p>;
}

function renderStory() {
  return render(
    <StoryMotion>
      <ol>
        <li data-reveal>
          <span data-timeline-dot data-offset="0" />
          2019
        </li>
        <li data-reveal>
          <span data-timeline-dot data-offset="100" />
          April 2025
        </li>
        <li data-reveal>
          <span data-timeline-dot data-offset="200" />
          June 2025
        </li>
      </ol>
      <ActiveStep />
    </StoryMotion>,
  );
}

function allowMotion() {
  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    value: FakeIntersectionObserver,
  });
}

// Where the reading point (60% down the window) is, measured from the first dot.
const READING_POINT = window.innerHeight * 0.6;
let reach = 0;

function scrollTo(nextReach: number) {
  reach = nextReach;
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

function container() {
  return screen.getByRole('list').parentElement;
}

describe('StoryMotion', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    observed = [];
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('shows everything as it is where the browser cannot tell what is in view', () => {
    renderStory();

    expect(container()).not.toHaveAttribute('data-motion');
    expect(screen.getByText('2019')).toBeVisible();
    expect(screen.getByText('Active step: null')).toBeInTheDocument();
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

  it('moves the active step down as the reader scrolls, pausing at each dot', () => {
    allowMotion();
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      // Runs at once; 0 tells StoryMotion no frame is still waiting.
      callback(0);
      return 0;
    });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const top = READING_POINT - reach + Number(this.dataset.offset ?? 0);
      return { top, height: 0 } as DOMRect;
    });
    reach = -50;
    renderStory();
    const line = () => Number(container()?.style.getPropertyValue('--story-progress'));

    expect(screen.getByText('Active step: 0')).toBeInTheDocument();
    expect(line()).toBe(0);

    scrollTo(30);
    expect(screen.getByText('Active step: 0')).toBeInTheDocument();
    expect(line()).toBe(0);

    scrollTo(130);
    expect(screen.getByText('Active step: 1')).toBeInTheDocument();
    expect(line()).toBe(0.5);

    scrollTo(199);
    expect(screen.getByText('Active step: 1')).toBeInTheDocument();

    scrollTo(200);
    expect(screen.getByText('Active step: 2')).toBeInTheDocument();
    expect(line()).toBe(1);

    scrollTo(30);
    expect(screen.getByText('Active step: 0')).toBeInTheDocument();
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
