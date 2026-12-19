import { act, render, screen } from '@testing-library/react';

import { COACHING_PLACES } from '../../content/coaching';
import { PlacesSteps } from './PlacesSteps';

type Callback = (entries: { isIntersecting: boolean; target: Element }[]) => void;
let lastCallback: Callback | undefined;
const observed: Element[] = [];

class FakeIntersectionObserver {
  constructor(callback: Callback) {
    lastCallback = callback;
  }
  observe(element: Element) {
    observed.push(element);
  }
  disconnect() {
    observed.length = 0;
  }
}

const step = (name: string) => screen.getByRole('heading', { level: 3, name }).closest('li');

describe('PlacesSteps', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    lastCallback = undefined;
  });

  it('lights the step at the middle of the screen as the page scrolls', () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    render(<PlacesSteps steps={COACHING_PLACES.steps} />);

    expect(step('Understand')).toHaveAttribute('aria-current', 'step');
    expect(observed).toHaveLength(4);

    act(() => lastCallback?.([{ isIntersecting: true, target: observed[2] as Element }]));
    expect(step('Support')).toHaveAttribute('aria-current', 'step');
    expect(step('Understand')).not.toHaveAttribute('aria-current');

    // Leaving the band keeps the last lit step.
    act(() => lastCallback?.([{ isIntersecting: false, target: observed[2] as Element }]));
    expect(step('Support')).toHaveAttribute('aria-current', 'step');
  });

  it('keeps the first step lit where the browser can’t watch scrolling', () => {
    render(<PlacesSteps steps={COACHING_PLACES.steps} />);
    expect(step('Understand')).toHaveAttribute('aria-current', 'step');
  });
});
