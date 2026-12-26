import { act, render } from '@testing-library/react';

import { ModulesGrid } from './ModulesGrid';

/** A card like the real ones: an accordion item whose panel clips an answer. */
function Card({ name }: { name: string }) {
  return (
    <li data-testid={name}>
      <div data-accordion-item="">
        <div data-accordion-panel="">
          <div data-accordion-inner="">
            <div data-testid={`${name}-answer`} />
          </div>
        </div>
      </div>
    </li>
  );
}

const stubHeight = (element: Element, height: number) => {
  element.getBoundingClientRect = () => ({ height }) as DOMRect;
};

describe('ModulesGrid', () => {
  let resize: () => void = () => undefined;

  afterEach(() => {
    Reflect.deleteProperty(window, 'ResizeObserver');
  });

  it('keeps room on desktop for the tallest card with its longest week open', () => {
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
    const { getByRole, getByTestId } = render(
      <ModulesGrid>
        <Card name="understand" />
        <Card name="reset" />
      </ModulesGrid>,
    );
    // Understand is 400.2px with a 30px panel half open; its answer is 84px. Reset is 358px shut,
    // with an 80px answer.
    stubHeight(getByTestId('understand'), 400.2);
    stubHeight(getByTestId('understand').querySelector('[data-accordion-panel]')!, 30);
    stubHeight(getByTestId('understand-answer'), 84);
    stubHeight(getByTestId('reset'), 358);
    stubHeight(getByTestId('reset-answer'), 80);

    act(() => resize());

    // 400.2 - 30 + 84 = 454.2, rounded up; only the lg: class turns it into a min-height.
    const grid = getByRole('list');
    expect(grid.style.getPropertyValue('--modules-reserved-height')).toBe('455px');
    expect(grid).toHaveClass('lg:min-h-(--modules-reserved-height)');
  });

  it('leaves the height alone where sizes cannot be watched', () => {
    const { getByRole } = render(
      <ModulesGrid>
        <Card name="understand" />
      </ModulesGrid>,
    );

    expect(getByRole('list')).not.toHaveAttribute('style');
  });
});
