import { act, render, screen } from '@testing-library/react';

import { ScrollReveal } from './ScrollReveal';

type Entry = { isIntersecting: boolean; target: Element };
let callback: (entries: Entry[]) => void = () => undefined;
let observed: Element[] = [];

class FakeIntersectionObserver {
  constructor(onChange: (entries: Entry[]) => void) {
    callback = onChange;
  }
  observe(element: Element) {
    observed.push(element);
  }
  unobserve() {}
  disconnect() {}
}

function renderReveal() {
  render(
    <ScrollReveal>
      <h2 data-reveal>Heading</h2>
      <p data-reveal>First</p>
      <p data-reveal>Second</p>
    </ScrollReveal>,
  );
  return screen.getByText('Heading').parentElement;
}

describe('ScrollReveal', () => {
  afterEach(() => {
    observed = [];
    Reflect.deleteProperty(window, 'IntersectionObserver');
  });

  it('leaves everything as it is where the browser cannot tell what is in view', () => {
    const root = renderReveal();

    expect(root).not.toHaveAttribute('data-motion');
    expect(screen.getByText('First')).toBeVisible();
  });

  it('reveals blocks as they scroll in, one after another when they arrive together', () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    const root = renderReveal();

    expect(root).toHaveAttribute('data-motion', 'on');
    expect(observed).toHaveLength(3);
    const [heading, first] = observed;
    act(() =>
      callback([
        { isIntersecting: true, target: heading! },
        { isIntersecting: true, target: first! },
        { isIntersecting: false, target: observed[2]! },
      ]),
    );

    expect(heading).toHaveAttribute('data-shown');
    expect((first as HTMLElement).style.getPropertyValue('--reveal-delay')).toBe('90ms');
    expect(observed[2]).not.toHaveAttribute('data-shown');
  });

  it('also watches blocks that appear later, such as filtered cards', async () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: FakeIntersectionObserver,
    });
    const { rerender } = render(
      <ScrollReveal>
        <p data-reveal>Always</p>
      </ScrollReveal>,
    );
    expect(observed).toHaveLength(1);

    rerender(
      <ScrollReveal>
        <p data-reveal>Always</p>
        <ul>
          <li data-reveal>Later</li>
        </ul>
      </ScrollReveal>,
    );

    // MutationObserver callbacks run as a microtask.
    await act(async () => undefined);
    expect(observed).toContain(screen.getByText('Later'));
  });

  it('brings the #section in the address into view once the page is there', () => {
    const original = Element.prototype.scrollIntoView;
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    window.history.pushState({}, '', '/#later-section');

    render(
      <ScrollReveal>
        <section id="later-section">Later</section>
      </ScrollReveal>,
    );

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByText('Later'));
    window.history.pushState({}, '', '/');
    Element.prototype.scrollIntoView = original;
  });
});
