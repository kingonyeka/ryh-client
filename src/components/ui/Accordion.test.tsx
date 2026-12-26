import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Accordion } from './Accordion';

const ITEMS = [
  { id: 'a', title: 'First question', content: 'First answer' },
  { id: 'b', title: 'Second question', content: 'Second answer' },
];

function renderAccordion(defaultOpenIds?: string[]) {
  render(
    <Accordion
      items={ITEMS}
      defaultOpenIds={defaultOpenIds}
      classNames={{ item: 'card', itemOpen: 'card-open' }}
    />,
  );
}

function question(name: string) {
  return screen.getByRole('button', { name });
}

describe('Accordion', () => {
  it('puts each question in a heading and starts with the chosen items open', () => {
    renderAccordion(['a']);

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
    expect(question('First question')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'First question' })).toHaveTextContent(
      'First answer',
    );
    expect(question('Second question')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Second answer')).not.toBeVisible();
    expect(question('First question').closest('.card')).toHaveClass('card-open');
  });

  it('uses level-4 headings under a section of its own', () => {
    render(<Accordion items={ITEMS} headingLevel={4} />);

    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2);
  });

  it('opens and closes each item on its own', async () => {
    const user = userEvent.setup();
    renderAccordion(['a']);

    await user.click(question('Second question'));
    expect(screen.getByText('Second answer')).toBeVisible();
    expect(screen.getByText('First answer')).toBeVisible();

    await user.click(question('First question'));
    expect(screen.queryByText('First answer')).not.toBeVisible();
    expect(question('First question')).toHaveAttribute('aria-expanded', 'false');
  });

  it('works from the keyboard', async () => {
    const user = userEvent.setup();
    renderAccordion();

    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByText('First answer')).toBeVisible();
    await user.tab();
    await user.keyboard(' ');
    expect(screen.getByText('Second answer')).toBeVisible();
  });

  it('can show a plus that turns into a minus', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion items={ITEMS} icon="plusMinus" classNames={{ icon: 'icon' }} />,
    );
    const plus = () => container.querySelector('svg.icon path[d="M12 5v14M5 12h14"]');

    expect(plus()?.parentElement).not.toHaveClass('opacity-0');
    await user.click(question('First question'));
    expect(plus()?.parentElement).toHaveClass('opacity-0');
  });

  it('keeps one answer open at a time in single mode, and closes the open one when chosen', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} mode="single" defaultOpenIds={['a', 'b']} />);

    // Only the first of the default items opens.
    expect(screen.getByText('First answer')).toBeVisible();
    expect(screen.queryByText('Second answer')).not.toBeVisible();

    await user.click(question('Second question'));
    expect(screen.getByText('Second answer')).toBeVisible();
    expect(screen.queryByText('First answer')).not.toBeVisible();
    expect(screen.getByRole('region', { name: 'First question', hidden: true })).toHaveAttribute(
      'inert',
    );

    await user.click(question('Second question'));
    expect(screen.queryByText('Second answer')).not.toBeVisible();
    expect(question('Second question')).toHaveAttribute('aria-expanded', 'false');
  });

  describe('with the height reserved', () => {
    let resize: () => void = () => undefined;

    beforeEach(() => {
      Object.defineProperty(window, 'ResizeObserver', {
        configurable: true,
        value: class {
          constructor(onResize: () => void) {
            resize = onResize;
          }
          observe() {}
          disconnect() {}
        },
      });
    });

    afterEach(() => {
      Reflect.deleteProperty(window, 'ResizeObserver');
    });

    it('stays as tall as the closed questions plus the longest answer', () => {
      const { container } = render(<Accordion items={ITEMS} mode="single" isHeightReserved />);
      const list = container.firstElementChild as HTMLElement;
      // Each item is a 60.4px question row (a scaled root font gives fractions); the answers are
      // 40px and 120.3px tall; gaps are 12px. Shut panels are 0px.
      const heights = new Map<Element, number>();
      list.querySelectorAll('[data-accordion-item]').forEach((item) => heights.set(item, 60.4));
      const answers = [...list.querySelectorAll('[data-accordion-inner]')].map(
        (inner) => inner.firstElementChild!,
      );
      heights.set(answers[0]!, 40);
      heights.set(answers[1]!, 120.3);
      for (const [element, height] of heights) {
        element.getBoundingClientRect = () => ({ height }) as DOMRect;
      }
      list.style.rowGap = '12px';

      act(() => resize());

      // 60.4 + 60.4 + 12 + 120.3 = 253.1, rounded up so the tallest answer always fits.
      expect(list).toHaveStyle({ minHeight: '254px' });
    });

    it('leaves the height alone where sizes cannot be watched', () => {
      Reflect.deleteProperty(window, 'ResizeObserver');
      const { container } = render(<Accordion items={ITEMS} isHeightReserved />);

      expect(container.firstElementChild).not.toHaveAttribute('style');
    });
  });
});
